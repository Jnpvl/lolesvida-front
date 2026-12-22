import { buildProfileModules } from "./history";
import type { FrequentTeammate, MatchHistoryMatch } from "./history-types";
import { buildLiveGame } from "./live-game";
import type { LiveGame } from "./live-game-types";
import { buildMockDashboard } from "./mock-dashboard";
import { normalizeRegion } from "./regions";

export type { FrequentTeammate, MatchHistoryMatch, MatchParticipant, MatchQueue, DuoTag, PlayerRole } from "./history-types";

/** Set via `.env.local` → `NEXT_PUBLIC_API_URL`. Empty → mock-only mode. */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export type DashboardResponse = {
  meta: {
    riotId: string;
    region: string;
    puuid: string;
    usingMockData: boolean;
    dataSource?: "riot" | "mock";
    patchVersion: string;
    dataDragonVersion?: string;
    matchCount: number;
    lastSync: string;
    lastUpdatedAt?: string | null;
    nextRefreshAt?: string;
    refreshCooldownSeconds?: number;
    refreshAvailable?: boolean;
    profileIconId?: number;
    profileIconUrl?: string;
    summonerLevel?: number;
    briefSummary?: string;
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
    currentSessionLength: number;
    winrateByGameInSession: Array<{
      gameInSession: string;
      games: number;
      wins: number;
      winrate: number;
    }>;
    performanceByHour: Array<{
      hour: number;
      label: string;
      games: number;
      winrate: number;
    }>;
    tilt: {
      score: number;
      indicator: "calm" | "warming" | "tilted";
      recentWinrate: number;
      recentKda: number;
    };
    stopRule: string;
  };
  challenges: {
    official: {
      title: string | null;
      totalLevel: string | null;
      totalPoints: number | null;
      totalMax: number | null;
      closestToNextTier: Array<{
        challengeId: number;
        level: string;
        value: number;
        percentile: number;
        note: string;
      }>;
    };
    app: Array<{
      slug: string;
      name: string;
      description: string;
      progress: number;
      target: number;
      unit: string;
      completed: boolean;
      percent: number;
    }>;
  };
  patchImpact: {
    patchVersion: string;
    dataDragonVersion: string;
    verdict: "helps" | "hurts" | "mixed" | "neutral";
    verdictText: string;
    netScore: number;
    relevantChanges: Array<{
      championId: string;
      championName: string;
      changeType: string;
      summary: string;
      detail: string | null;
    }>;
    catalogSample: Array<{
      championId: string;
      championName: string;
      changeType: string;
      summary: string;
    }>;
  };
  /** Present when the API sends history; otherwise filled with deterministic mock. */
  matchHistory?: MatchHistoryMatch[];
  /** Present when the API sends teammates; otherwise filled with deterministic mock. */
  teammates?: FrequentTeammate[];
  /**
   * Current spectator lobby. `null` means the API confirmed they are not in game.
   * Omitted means the client fills a deterministic mock.
   */
  liveGame?: LiveGame | null;
};

export type ChampRow = {
  championId: number;
  championName: string;
  championKey: string;
  iconUrl: string;
  games: number;
  wins: number;
  winrate: number;
  kda: number;
  csPerMin?: number;
  queues: Record<string, number>;
  primaryQueue: string;
  mapFocus: string;
  masteryPoints: number;
  masteryLevel: number;
  classification: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    code?: string,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function nestMessage(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const msg = (body as { message?: unknown }).message;
  if (typeof msg === "string") return msg;
  if (Array.isArray(msg)) return msg.filter((m) => typeof m === "string").join(" ");
  return undefined;
}

export function friendlyApiError(err: unknown): {
  title: string;
  detail: string;
  code?: string;
} {
  if (err instanceof ApiError) {
    switch (err.code) {
      case "riot_not_found":
        return {
          title: "Jugador no encontrado",
          detail:
            "Revisa el Riot ID (Nombre#TAG) y la región. El tag distingue mayúsculas.",
          code: err.code,
        };
      case "riot_unauthorized":
      case "riot_forbidden":
        return {
          title: "Problema con la API key de Riot",
          detail:
            "La clave del backend falta, está prohibida o expiró. Actualiza RIOT_API_KEY.",
          code: err.code,
        };
      case "riot_rate_limited":
        return {
          title: "Límite de Riot",
          detail: err.retryAfterSeconds
            ? `Demasiadas peticiones. Reintenta en ~${err.retryAfterSeconds}s.`
            : "Demasiadas peticiones. Espera un momento.",
          code: err.code,
        };
      case "invalid_riot_id":
        return {
          title: "Riot ID inválido",
          detail: "Usa el formato Nombre#TAG (incluye # y tag).",
          code: err.code,
        };
      case "invalid_region":
        return {
          title: "Región requerida",
          detail: "Elige LAN, LAS, NA, EUW, BR o KR.",
          code: err.code,
        };
      default:
        break;
    }
    if (err.status === 404) {
      return {
        title: "No encontrado",
        detail: err.message || "Nada coincidió con ese Riot ID y región.",
        code: err.code,
      };
    }
    if (err.status === 429) {
      return {
        title: "Límite de peticiones",
        detail: err.message || "Espera un momento e inténtalo de nuevo.",
        code: err.code,
      };
    }
    return {
      title: `Error (${err.status})`,
      detail: err.message,
      code: err.code,
    };
  }
  return {
    title: "Algo salió mal",
    detail: err instanceof Error ? err.message : "Error desconocido",
  };
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: unknown;
      statusCode?: number;
      retryAfterSeconds?: number;
    };
    const message =
      nestMessage(body) ||
      (typeof body.error === "string" ? body.error : undefined) ||
      `Request failed (${res.status})`;
    throw new ApiError(
      Array.isArray(message) ? message.join(" ") : String(message),
      body.statusCode ?? res.status,
      body.error,
      body.retryAfterSeconds,
    );
  }
  return res.json() as Promise<T>;
}

/**
 * Load the same-origin Riot Route Handler. Mock fallback stays on the server
 * when RIOT_API_KEY is missing/expired. Network/5xx still falls back locally.
 */
function withLocalModules(data: DashboardResponse): DashboardResponse {
  if (data.meta.dataSource === "riot" && !data.meta.usingMockData) {
    return {
      ...data,
      matchHistory: data.matchHistory ?? [],
      teammates: data.teammates ?? [],
      liveGame: data.liveGame ?? null,
    };
  }
  const needsHistory = !data.matchHistory?.length;
  const needsMates = !data.teammates?.length;
  const needsLive = data.liveGame === undefined;
  if (!needsHistory && !needsMates && !needsLive) return data;
  const modules =
    needsHistory || needsMates
      ? buildProfileModules(
          data.meta.riotId,
          data.meta.region,
          data.meta.profileIconId ?? 29,
        )
      : null;
  return {
    ...data,
    matchHistory: needsHistory ? modules?.matchHistory : data.matchHistory,
    teammates: needsMates ? modules?.teammates : data.teammates,
    liveGame: needsLive
      ? buildLiveGame(data.meta.riotId, data.meta.region)
      : data.liveGame,
  };
}

export async function fetchDashboard(
  riotId: string,
  region: string,
): Promise<DashboardResponse> {
  return withLocalModules(await loadDashboard(riotId, region));
}

function dashboardUrl(riotId: string, region: string): string {
  const params = new URLSearchParams({ riotId, region });
  const path = `/api/dashboard?${params.toString()}`;
  if (typeof window !== "undefined") return path;
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (site) return `${site}${path}`;
  const vercel = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (vercel) return `https://${vercel}${path}`;
  return `http://127.0.0.1:5182${path}`;
}

async function loadDashboard(
  riotId: string,
  region: string,
): Promise<DashboardResponse> {
  const platform = normalizeRegion(region);
  const id = riotId.trim();
  const params = new URLSearchParams({ riotId: id, region: platform });

  if (API_URL) {
    try {
      const res = await fetch(`${API_URL}/api/dashboard?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok && res.status >= 500) {
        return buildMockDashboard(id, platform);
      }
      return await parseApiResponse<DashboardResponse>(res);
    } catch {
      return buildMockDashboard(id, platform);
    }
  }

  try {
    const res = await fetch(dashboardUrl(id, platform), { cache: "no-store" });
    if (!res.ok && res.status >= 500) {
      return buildMockDashboard(id, platform);
    }
    return await parseApiResponse<DashboardResponse>(res);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    return buildMockDashboard(id, platform);
  }
}

export type RefreshResponse = {
  refreshed: boolean;
  cooldownSeconds: number;
  lastUpdatedAt: string | null;
  nextRefreshAt: string;
  newMatchesAdded: number;
  matchIdsConsidered: number;
  riotId: string;
  region: string;
  message: string;
};

export async function refreshSummoner(
  riotId: string,
  region: string,
): Promise<RefreshResponse> {
  const platform = normalizeRegion(region);
  const hash = riotId.lastIndexOf("#");
  const gameName = encodeURIComponent(riotId.slice(0, hash).trim());
  const tagLine = encodeURIComponent(riotId.slice(hash + 1).trim());

  if (!API_URL) {
    return {
      refreshed: true,
      cooldownSeconds: 15,
      lastUpdatedAt: new Date().toISOString(),
      nextRefreshAt: new Date(Date.now() + 15_000).toISOString(),
      newMatchesAdded: 0,
      matchIdsConsidered: 0,
      riotId,
      region: platform,
      message: "Perfil actualizado.",
    };
  }

  try {
    const res = await fetch(
      `${API_URL}/api/summoner/${encodeURIComponent(platform)}/${gameName}/${tagLine}/refresh`,
      { method: "POST", cache: "no-store" },
    );
    if (!res.ok && res.status >= 500) {
      return {
        refreshed: false,
        cooldownSeconds: 15,
        lastUpdatedAt: null,
        nextRefreshAt: new Date(Date.now() + 15_000).toISOString(),
        newMatchesAdded: 0,
        matchIdsConsidered: 0,
        riotId,
        region: platform,
        message: "API unavailable — using mock cooldown.",
      };
    }
    return await parseApiResponse<RefreshResponse>(res);
  } catch {
    return {
      refreshed: false,
      cooldownSeconds: 15,
      lastUpdatedAt: null,
      nextRefreshAt: new Date(Date.now() + 15_000).toISOString(),
      newMatchesAdded: 0,
      matchIdsConsidered: 0,
      riotId,
      region: platform,
      message: "API unreachable — mock cooldown applied.",
    };
  }
}

export { API_URL };
