import { unstable_cache } from "next/cache";
import {
  keyUnavailableError,
  parseRetryAfter,
  rateLimitedError,
  RiotHttpError,
} from "./errors";

/**
 * Server-only Riot HTTP client.
 * Reads `RIOT_API_KEY` from the environment and never returns it to callers.
 * Budgets stay under a development key (20 req/s, 100 req/2 min).
 */

const WINDOW_MS = 120_000;
const WINDOW_LIMIT = 92;
const SECOND_LIMIT = 18;
const MAX_CONCURRENT = 4;
const MAX_RETRIES = 2;
/** Waiting longer than this would risk the function timeout, so fail with 429. */
const MAX_WAIT_MS = 6_000;
const REQUEST_TIMEOUT_MS = 10_000;
const REJECTED_KEY_PAUSE_MS = 30_000;
const MEMORY_MAX_ENTRIES = 1_500;

type CacheEntry = { expires: number; value: unknown };

const memory = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();
const windowHits: number[] = [];
let active = 0;
const waiters: Array<() => void> = [];
let blockedUntil = 0;
let rejectedKey: { key: string; until: number } | null = null;

function usableRiotKey(): string {
  const key = process.env.RIOT_API_KEY?.trim();
  if (!key) throw keyUnavailableError();
  if (rejectedKey?.key === key && rejectedKey.until > Date.now()) {
    throw keyUnavailableError();
  }
  return key;
}

/** Fails fast with `riot_key_unavailable` before any other work. */
export function assertRiotKey(): void {
  usableRiotKey();
}

function pruneWindow(now: number) {
  while (windowHits.length > 0 && now - windowHits[0] >= WINDOW_MS) {
    windowHits.shift();
  }
}

async function acquireSlot(): Promise<void> {
  if (active < MAX_CONCURRENT) {
    active += 1;
    return;
  }
  await new Promise<void>((resolve) => waiters.push(resolve));
}

function releaseSlot() {
  const next = waiters.shift();
  if (next) next();
  else active -= 1;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForBudget(): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  for (;;) {
    const now = Date.now();
    pruneWindow(now);
    const lastSecond = windowHits.filter((t) => now - t < 1000).length;
    const blockedMs = blockedUntil - now;
    if (
      blockedMs <= 0 &&
      windowHits.length < WINDOW_LIMIT &&
      lastSecond < SECOND_LIMIT
    ) {
      windowHits.push(now);
      return;
    }
    const windowMs =
      windowHits.length >= WINDOW_LIMIT ? WINDOW_MS - (now - windowHits[0]) : 0;
    const waitMs = Math.max(blockedMs, windowMs, 80);
    if (now + waitMs > deadline) {
      throw rateLimitedError(Math.ceil(waitMs / 1000));
    }
    await sleep(waitMs);
  }
}

function cacheGet<T>(key: string): T | undefined {
  const hit = memory.get(key);
  if (!hit) return undefined;
  if (hit.expires <= Date.now()) {
    memory.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function cacheSet(key: string, value: unknown, ttlMs: number) {
  if (memory.size >= MEMORY_MAX_ENTRIES) {
    const oldest = memory.keys().next().value;
    if (oldest !== undefined) memory.delete(oldest);
  }
  memory.set(key, { expires: Date.now() + ttlMs, value });
}

export type RiotGetOptions<T> = {
  ttlSeconds?: number;
  allow404?: boolean;
  /**
   * Also keep the result in the Next data cache, which survives cold starts and
   * key rotation. Only for data that barely changes (finished matches, names).
   */
  persist?: boolean;
  /** Drop the fields the app never reads before caching. */
  trim?: (raw: T) => T;
};

export async function riotGet<T>(
  url: string,
  options: RiotGetOptions<T> = {},
): Promise<T | null> {
  const ttlSeconds = options.ttlSeconds ?? 60;
  const cached = cacheGet<T | null>(url);
  if (cached !== undefined) return cached;

  const pending = inflight.get(url);
  if (pending) return pending as Promise<T | null>;

  const request = () => requestRiot<T>(url, options);
  const task = (
    options.persist
      ? unstable_cache(request, ["riot", url], { revalidate: ttlSeconds })()
      : request()
  ).then((value) => {
    const ttl = value === null ? Math.min(ttlSeconds, 30) : ttlSeconds;
    cacheSet(url, value, ttl * 1000);
    return value;
  });
  inflight.set(url, task);
  try {
    return await task;
  } finally {
    inflight.delete(url);
  }
}

async function requestRiot<T>(
  url: string,
  options: RiotGetOptions<T>,
): Promise<T | null> {
  const key = usableRiotKey();

  await acquireSlot();
  try {
    for (let attempt = 0; ; attempt++) {
      await waitForBudget();
      let res: Response;
      try {
        res = await fetch(url, {
          headers: { "X-Riot-Token": key },
          cache: "no-store",
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
      } catch {
        throw new RiotHttpError(
          "No se pudo conectar con la API de Riot.",
          502,
          "riot_unavailable",
        );
      }

      if (res.ok) {
        const json = (await res.json()) as T;
        return options.trim ? options.trim(json) : json;
      }

      if (res.status === 404) {
        if (options.allow404) return null;
        throw new RiotHttpError(
          "Riot no encontró ese recurso.",
          404,
          "riot_not_found",
        );
      }

      if (res.status === 401 || res.status === 403) {
        rejectedKey = { key, until: Date.now() + REJECTED_KEY_PAUSE_MS };
        throw keyUnavailableError();
      }

      if (res.status === 429) {
        const retryAfter = parseRetryAfter(res.headers.get("retry-after")) ?? 5;
        blockedUntil = Math.max(blockedUntil, Date.now() + retryAfter * 1000);
        if (attempt >= MAX_RETRIES) throw rateLimitedError(retryAfter);
        continue;
      }

      if (res.status >= 500 && attempt < MAX_RETRIES) {
        await sleep(300 * (attempt + 1));
        continue;
      }

      throw new RiotHttpError(
        `La API de Riot respondió con un error (${res.status}).`,
        502,
        "riot_unavailable",
      );
    }
  } finally {
    releaseSlot();
  }
}

export async function mapPool<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R>,
  concurrency = MAX_CONCURRENT,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }
  const n = Math.max(1, Math.min(concurrency, items.length || 1));
  await Promise.all(Array.from({ length: n }, () => run()));
  return results;
}

/**
 * Best-effort batch: keeps what loaded and stops asking once Riot rate limits.
 * Throws when the key is rejected or when nothing at all could be loaded.
 */
export async function collectPool<T, R>(
  items: T[],
  worker: (item: T, index: number) => Promise<R | null>,
): Promise<{ values: R[]; missing: number; retryAfterSeconds?: number }> {
  let lastError: unknown = null;
  let limited: RiotHttpError | null = null;
  const rows = await mapPool(items, async (item, index) => {
    if (limited) return null;
    try {
      return await worker(item, index);
    } catch (err) {
      if (err instanceof RiotHttpError) {
        if (err.code === "riot_key_unavailable") throw err;
        if (err.code === "riot_rate_limited") limited = err;
      }
      lastError = err;
      return null;
    }
  });
  const values = rows.filter((row) => row !== null) as R[];
  const failure = limited ?? lastError;
  if (values.length === 0 && failure) throw failure;
  return {
    values,
    missing: items.length - values.length,
    retryAfterSeconds: (limited as RiotHttpError | null)?.retryAfterSeconds,
  };
}
