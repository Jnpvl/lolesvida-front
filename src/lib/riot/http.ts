import { NextResponse } from "next/server";
import { parsePlatform } from "../regions";
import {
  invalidRegionError,
  invalidRiotIdError,
  RiotHttpError,
} from "./errors";

/** `revalidate: 0` marks partial data that a shared cache must not keep. */
export function jsonWithCache<T>(
  body: T,
  { revalidate, swr = 0 }: { revalidate: number; swr?: number },
): NextResponse {
  const cacheControl =
    revalidate <= 0
      ? "no-store"
      : `public, s-maxage=${revalidate}${swr > 0 ? `, stale-while-revalidate=${swr}` : ""}`;
  return NextResponse.json(body, {
    headers: { "Cache-Control": cacheControl },
  });
}

export function errorResponse(err: unknown): NextResponse {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (err instanceof RiotHttpError) {
    if (err.retryAfterSeconds != null) {
      headers.set("Retry-After", String(err.retryAfterSeconds));
    }
    return NextResponse.json(
      {
        error: err.code,
        message: err.message,
        statusCode: err.status,
        retryAfterSeconds: err.retryAfterSeconds,
        subject: err.subject,
      },
      { status: err.status, headers },
    );
  }
  console.error(err);
  return NextResponse.json(
    { error: "internal_error", message: "Error interno.", statusCode: 500 },
    { status: 500, headers },
  );
}

export function requireRiotId(value: string | null): string {
  const riotId = (value ?? "").trim();
  const hash = riotId.lastIndexOf("#");
  const gameName = riotId.slice(0, Math.max(0, hash)).trim();
  const tagLine = riotId.slice(hash + 1).trim();
  if (hash <= 0 || !gameName || !tagLine) throw invalidRiotIdError();
  return `${gameName}#${tagLine}`;
}

export function requirePlatform(value: string | null): string {
  const platform = parsePlatform(value ?? "");
  if (!platform) throw invalidRegionError();
  return platform;
}
