import { NextResponse } from "next/server";
import { RiotHttpError } from "./errors";

export function jsonWithCache<T>(
  body: T,
  options?: { status?: number; revalidate?: number; retryAfter?: number },
): NextResponse {
  const revalidate = options?.revalidate ?? 60;
  const headers = new Headers({
    "Cache-Control": `public, s-maxage=${revalidate}, stale-while-revalidate=${revalidate * 2}`,
  });
  if (options?.retryAfter != null) {
    headers.set("Retry-After", String(options.retryAfter));
  }
  return NextResponse.json(body, { status: options?.status ?? 200, headers });
}

export function errorResponse(err: unknown): NextResponse {
  if (err instanceof RiotHttpError) {
    return jsonWithCache(
      {
        error: err.code,
        message: err.message,
        statusCode: err.status,
        retryAfterSeconds: err.retryAfterSeconds,
      },
      {
        status: err.status,
        revalidate: 0,
        retryAfter: err.retryAfterSeconds,
      },
    );
  }
  return jsonWithCache(
    {
      error: "internal_error",
      message: err instanceof Error ? err.message : "Error interno",
      statusCode: 500,
    },
    { status: 500, revalidate: 0 },
  );
}

export function parseRiotId(value: string | null): {
  gameName: string;
  tagLine: string;
  riotId: string;
} | null {
  const riotId = (value ?? "").trim();
  const hash = riotId.lastIndexOf("#");
  if (hash <= 0 || hash === riotId.length - 1) return null;
  return {
    riotId,
    gameName: riotId.slice(0, hash).trim(),
    tagLine: riotId.slice(hash + 1).trim(),
  };
}
