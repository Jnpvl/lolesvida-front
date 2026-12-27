export type RiotErrorCode =
  | "riot_key_unavailable"
  | "riot_not_found"
  | "riot_rate_limited"
  | "riot_unavailable"
  | "invalid_riot_id"
  | "invalid_region"
  | "invalid_champion"
  | "catalog_unavailable";

export class RiotHttpError extends Error {
  status: number;
  code: RiotErrorCode;
  retryAfterSeconds?: number;
  /** Riot ID or champion the error refers to, when a request covers several. */
  subject?: string;

  constructor(
    message: string,
    status: number,
    code: RiotErrorCode,
    options?: { retryAfterSeconds?: number; subject?: string },
  ) {
    super(message);
    this.name = "RiotHttpError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = options?.retryAfterSeconds;
    this.subject = options?.subject;
  }
}

export function keyUnavailableError(): RiotHttpError {
  return new RiotHttpError(
    "La API de Riot no está disponible: la llave del servidor falta, caducó o fue rechazada.",
    503,
    "riot_key_unavailable",
  );
}

export function rateLimitedError(retryAfterSeconds: number): RiotHttpError {
  return new RiotHttpError(
    "Se alcanzó el límite de peticiones de Riot.",
    429,
    "riot_rate_limited",
    { retryAfterSeconds },
  );
}

export function invalidRegionError(): RiotHttpError {
  return new RiotHttpError(
    "Región no soportada. Usa la1, la2, na1, euw1, br1 o kr.",
    400,
    "invalid_region",
  );
}

export function invalidRiotIdError(): RiotHttpError {
  return new RiotHttpError(
    "Usa el formato Nombre#TAG.",
    400,
    "invalid_riot_id",
  );
}

export function isRiotRateLimited(err: unknown): err is RiotHttpError {
  return err instanceof RiotHttpError && err.code === "riot_rate_limited";
}

export function isRiotKeyUnavailable(err: unknown): err is RiotHttpError {
  return err instanceof RiotHttpError && err.code === "riot_key_unavailable";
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
