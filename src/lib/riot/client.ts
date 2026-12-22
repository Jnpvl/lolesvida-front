import { RiotHttpError, parseRetryAfter } from "./errors";

/**
 * Server-only Riot HTTP client.
 * Reads `RIOT_API_KEY` from the environment and never returns it to callers.
 */

const WINDOW_MS = 120_000;
const WINDOW_LIMIT = 92;
const SECOND_LIMIT = 18;
const MAX_CONCURRENT = 4;
const MAX_RETRIES = 2;

type CacheEntry = { expires: number; value: unknown };

const memory = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();
const windowHits: number[] = [];
let active = 0;
const waiters: Array<() => void> = [];
let keyExpired = false;

export type RiotKeyState = "live" | "pending" | "expired";

export function riotApiKey(): string | null {
  const key = process.env.RIOT_API_KEY?.trim();
  return key ? key : null;
}

export function riotKeyState(): RiotKeyState {
  if (keyExpired) return "expired";
  return riotApiKey() ? "live" : "pending";
}

export function markRiotKeyExpired(): void {
  keyExpired = true;
}

export function canUseRiot(): boolean {
  return riotKeyState() === "live";
}

function pruneWindow(now: number) {
  while (windowHits.length > 0 && now - windowHits[0] >= WINDOW_MS) {
    windowHits.shift();
  }
}

async function acquireSlot(): Promise<void> {
  if (active >= MAX_CONCURRENT) {
    await new Promise<void>((resolve) => waiters.push(resolve));
  }
  active += 1;
}

function releaseSlot() {
  active = Math.max(0, active - 1);
  const next = waiters.shift();
  if (next) next();
}

async function waitForBudget(): Promise<void> {
  for (;;) {
    const now = Date.now();
    pruneWindow(now);
    const lastSecond = windowHits.filter((t) => now - t < 1000).length;
    if (windowHits.length < WINDOW_LIMIT && lastSecond < SECOND_LIMIT) {
      windowHits.push(now);
      return;
    }
    const waitMs =
      lastSecond >= SECOND_LIMIT
        ? 80
        : Math.max(50, WINDOW_MS - (now - windowHits[0]) + 20);
    await new Promise((resolve) => setTimeout(resolve, Math.min(waitMs, 1500)));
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
  memory.set(key, { expires: Date.now() + ttlMs, value });
}

export type RiotGetOptions = {
  ttlSeconds?: number;
  allow404?: boolean;
};

export async function riotGet<T>(
  url: string,
  options: RiotGetOptions = {},
): Promise<T | null> {
  const ttlSeconds = options.ttlSeconds ?? 60;
  const cached = cacheGet<T | null>(url);
  if (cached !== undefined) return cached;

  const pending = inflight.get(url);
  if (pending) return pending as Promise<T | null>;

  const task = riotGetUncached<T>(url, options, ttlSeconds);
  inflight.set(url, task);
  try {
    return await task;
  } finally {
    inflight.delete(url);
  }
}

async function riotGetUncached<T>(
  url: string,
  options: RiotGetOptions,
  ttlSeconds: number,
): Promise<T | null> {
  const key = riotApiKey();
  if (!key) {
    throw new RiotHttpError(
      "RIOT_API_KEY is not configured",
      401,
      "riot_unauthorized",
    );
  }

  await acquireSlot();
  try {
    let lastError: RiotHttpError | null = null;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      await waitForBudget();
      const res = await fetch(url, {
        headers: { "X-Riot-Token": key },
        next: { revalidate: ttlSeconds },
      });

      if (res.ok) {
        const json = (await res.json()) as T;
        cacheSet(url, json, ttlSeconds * 1000);
        return json;
      }

      if (res.status === 404 && options.allow404) {
        cacheSet(url, null, Math.min(ttlSeconds, 30) * 1000);
        return null;
      }

      const retryAfter = parseRetryAfter(res.headers.get("retry-after"));

      if (res.status === 401 || res.status === 403) {
        markRiotKeyExpired();
        throw new RiotHttpError(
          "Riot API key is missing, forbidden, or expired",
          res.status,
          res.status === 401 ? "riot_unauthorized" : "riot_forbidden",
        );
      }

      if (res.status === 429) {
        lastError = new RiotHttpError(
          "Riot API rate limited",
          429,
          "riot_rate_limited",
          retryAfter ?? 8,
        );
        const wait = Math.min(Math.max(retryAfter ?? 2, 1), 12);
        await new Promise((resolve) => setTimeout(resolve, wait * 1000));
        continue;
      }

      if (res.status === 404) {
        throw new RiotHttpError("Riot resource not found", 404, "riot_not_found");
      }

      throw new RiotHttpError(
        `Riot request failed (${res.status})`,
        res.status,
        "riot_error",
      );
    }
    throw (
      lastError ??
      new RiotHttpError("Riot API rate limited", 429, "riot_rate_limited", 8)
    );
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
