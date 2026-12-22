export class RiotHttpError extends Error {
  status: number;
  code: string;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    code: string,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "RiotHttpError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function isRiotAuthError(err: unknown): boolean {
  return (
    err instanceof RiotHttpError && (err.status === 401 || err.status === 403)
  );
}

export function isRiotNotFound(err: unknown): boolean {
  return err instanceof RiotHttpError && err.status === 404;
}

export function isRiotRateLimited(err: unknown): boolean {
  return err instanceof RiotHttpError && err.status === 429;
}

export function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds);
  const date = Date.parse(header);
  if (Number.isFinite(date)) {
    return Math.max(0, Math.ceil((date - Date.now()) / 1000));
  }
  return undefined;
}
