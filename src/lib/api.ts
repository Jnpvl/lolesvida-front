import type { FrequentTeammate, MatchHistoryMatch } from "./history-types";
import type { LiveGame, LiveGameStatus } from "./live-game-types";
import type { PatchChangeKind } from "./patch-types";

export type {
  DuoTag,
  FrequentTeammate,
  MatchHistoryMatch,
  MatchParticipant,
  MatchQueue,
  PlayerRole,
} from "./history-types";

export type ChampRow = {
  championId: number;
  championName: string;
  championKey: string;
  iconUrl: string;
  games: number;
  wins: number;
  winrate: number;
  kda: number;
  csPerMin: number;
  queues: Record<string, number>;
  primaryQueue: string;
  /** Null when Riot's mastery endpoint did not answer. */
  masteryPoints: number | null;
  masteryLevel: number | null;
  classification: "main" | "trap" | "opportunity" | "situational";
};

export type PatchImpact = {
  /** `unavailable` means Riot's official notes could not be read. */
  status: "ok" | "unavailable";
  patchVersion: string | null;
  sourceUrl: string;
  verdict: "helps" | "hurts" | "mixed" | "neutral";
  verdictText: string;
  relevantChanges: Array<{
    championKey: string;
    championName: string;
    kind: PatchChangeKind;
    lines: string[];
  }>;
};

export type DashboardResponse = {
  meta: {
    riotId: string;
    region: string;
    puuid: string;
    patchVersion: string | null;
    /** Matches loaded, remakes included. */
    matchCount: number;
    /** Matches Riot listed. Higher than `matchCount` when some failed, which only skips the cache. */
    requestedMatches: number;
    remakes: number;
    lastUpdatedAt: string;
    profileIconId: number | null;
    profileIconUrl: string | null;
    summonerLevel: number | null;
    briefSummary: string;
  };
  rank: Array<{
    queueType: string;
    tier?: string;
    rank?: string;
    leaguePoints?: number;
    wins?: number;
    losses?: number;
  }>;
  pool: {
    summary: {
      analyzedGames: number;
      uniqueChampions: number;
      srGames: number;
      aramGames: number;
    };
    mains: ChampRow[];
    traps: ChampRow[];
    situational: ChampRow[];
    all: ChampRow[];
  };
  tilt: {
    sessionCount: number;
    lastSessionLength: number;
    winrateByGameInSession: Array<{
      gameInSession: string;
      games: number;
      wins: number;
      winrate: number;
    }>;
    tilt: {
      score: number;
      indicator: "calm" | "warming" | "tilted";
      recentGames: number;
      recentWinrate: number;
      recentKda: number;
    };
    stopRule: string;
  };
  challenges: {
    official: {
      /** False when Riot's challenges endpoint did not answer. */
      available: boolean;
      title: string;
      totalLevel: string | null;
      totalPoints: number | null;
      totalMax: number | null;
      closestToNextTier: Array<{
        challengeId: number;
        name: string;
        level: string;
        nextLevel: string;
        value: number;
        target: number;
        percent: number;
      }>;
    };
    app: Array<{
      slug: string;
      name: string;
      description: string;
      detail: string;
      progress: number;
      target: number;
      unit: string;
      completed: boolean;
      percent: number;
    }>;
  };
  patchImpact: PatchImpact;
  matchHistory: MatchHistoryMatch[];
  teammates: FrequentTeammate[];
  liveGame: LiveGame | null;
  liveGameStatus: LiveGameStatus;
};

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;
  subject?: string;

  constructor(
    message: string,
    status: number,
    options: { code?: string; retryAfterSeconds?: number; subject?: string } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options.code;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.subject = options.subject;
  }
}

export type FriendlyError = { title: string; detail: string };

export function friendlyApiError(err: unknown): FriendlyError {
  if (!(err instanceof ApiError)) {
    return {
      title: "No se pudo conectar",
      detail: "Revisa tu conexión e inténtalo de nuevo.",
    };
  }
  switch (err.code) {
    case "riot_key_unavailable":
      return {
        title: "Datos de Riot no disponibles",
        detail:
          "La llave de la API de Riot falta, caducó o fue rechazada. En cuanto se renueve, los datos volverán.",
      };
    case "riot_not_found":
      return {
        title: "Jugador no encontrado",
        detail: err.subject
          ? `Riot no encontró a ${err.subject}. Revisa el nombre, el tag y la región.`
          : "Revisa el Riot ID (Nombre#TAG) y la región.",
      };
    case "riot_rate_limited":
      return {
        title: "Límite de Riot alcanzado",
        detail: err.retryAfterSeconds
          ? `Hubo demasiadas peticiones. Reintenta en unos ${err.retryAfterSeconds} s.`
          : "Hubo demasiadas peticiones. Espera un momento.",
      };
    case "riot_unavailable":
      return {
        title: "Riot no responde",
        detail: "La API de Riot falló o tardó demasiado. Inténtalo de nuevo.",
      };
    case "catalog_unavailable":
      return {
        title: "Data Dragon no responde",
        detail:
          "No se pudo leer el catálogo de campeones de Riot. Inténtalo de nuevo.",
      };
    case "invalid_riot_id":
      return {
        title: "Riot ID inválido",
        detail: "Usa el formato Nombre#TAG, con # y tag.",
      };
    case "invalid_region":
      return {
        title: "Región no soportada",
        detail: "Elige LAN, LAS, NA, EUW, BR o KR.",
      };
    case "invalid_champion":
      return {
        title: "Campeón no encontrado",
        detail: "Ese campeón no existe en Data Dragon.",
      };
    default:
      return {
        title: "Algo salió mal",
        detail: "El servidor no pudo responder. Inténtalo de nuevo.",
      };
  }
}

/** GET a same-origin route handler. Failures throw `ApiError`. */
export async function getJson<T>(
  path: string,
  params: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<T> {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(query ? `${path}?${query}` : path, {
    cache: "no-store",
    signal,
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
      retryAfterSeconds?: number;
      subject?: string;
    };
    throw new ApiError(body.message ?? `Error ${res.status}`, res.status, {
      code: body.error,
      retryAfterSeconds: body.retryAfterSeconds,
      subject: body.subject,
    });
  }
  return (await res.json()) as T;
}

export function fetchDashboard(
  riotId: string,
  region: string,
  signal?: AbortSignal,
): Promise<DashboardResponse> {
  return getJson<DashboardResponse>("/api/dashboard", { riotId, region }, signal);
}
