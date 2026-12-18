/** Set via `.env.local` → `NEXT_PUBLIC_API_URL` (see `.env.example`). No hardcoded host. */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

if (!API_URL && typeof window !== "undefined") {
  console.error(
    "NEXT_PUBLIC_API_URL is not set. Copy frontend/.env.example to .env.local.",
  );
}

export type DashboardResponse = {
  meta: {
    riotId: string;
    region: string;
    puuid: string;
    usingMockData: boolean;
    dataSource?: "riot" | "mock";
    patchVersion: string;
    matchCount: number;
    lastSync: string;
    lastUpdatedAt?: string | null;
    nextRefreshAt?: string;
    refreshCooldownSeconds?: number;
    refreshAvailable?: boolean;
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
          title: "Player not found",
          detail:
            "Check the Riot ID spelling (Name#TAG) and region. Tags are case-sensitive.",
          code: err.code,
        };
      case "riot_unauthorized":
      case "riot_forbidden":
        return {
          title: "Riot API key issue",
          detail:
            "The backend Riot API key is missing, forbidden, or expired. Update RIOT_API_KEY in backend/.env.",
          code: err.code,
        };
      case "riot_rate_limited":
        return {
          title: "Rate limited by Riot",
          detail: err.retryAfterSeconds
            ? `Too many requests. Try again in about ${err.retryAfterSeconds}s.`
            : "Too many requests. Wait a moment and try again.",
          code: err.code,
        };
      case "invalid_riot_id":
        return {
          title: "Invalid Riot ID",
          detail: "Use the format Name#TAG (include the # and tag).",
          code: err.code,
        };
      case "invalid_region":
        return {
          title: "Region required",
          detail: "Pick a platform region such as na1, euw1, or lan1/la1.",
          code: err.code,
        };
      default:
        break;
    }
    if (err.status === 404) {
      return {
        title: "Not found",
        detail: err.message || "Nothing matched that Riot ID and region.",
        code: err.code,
      };
    }
    if (err.status === 429) {
      return {
        title: "Rate limited",
        detail: err.message || "Slow down and retry shortly.",
        code: err.code,
      };
    }
    if (err.status === 401 || err.status === 403) {
      return {
        title: "API key expired or forbidden",
        detail: err.message || "Check RIOT_API_KEY on the backend.",
        code: err.code,
      };
    }
    return {
      title: `Request failed (${err.status})`,
      detail: err.message,
      code: err.code,
    };
  }
  if (err instanceof TypeError) {
    return {
      title: "Backend unreachable",
      detail: `Could not reach ${API_URL}. Is the Nest API running?`,
    };
  }
  return {
    title: "Something went wrong",
    detail: err instanceof Error ? err.message : "Unknown error",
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

export async function fetchDashboard(
  riotId: string,
  region: string,
): Promise<DashboardResponse> {
  const params = new URLSearchParams({ riotId, region });
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/dashboard?${params.toString()}`, {
      cache: "no-store",
    });
  } catch (err) {
    throw err instanceof TypeError
      ? err
      : new TypeError("Network request failed");
  }
  return parseApiResponse<DashboardResponse>(res);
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
  const hash = riotId.lastIndexOf("#");
  const gameName = encodeURIComponent(riotId.slice(0, hash).trim());
  const tagLine = encodeURIComponent(riotId.slice(hash + 1).trim());
  const platform = encodeURIComponent(region.trim().toLowerCase());
  let res: Response;
  try {
    res = await fetch(
      `${API_URL}/api/summoner/${platform}/${gameName}/${tagLine}/refresh`,
      { method: "POST", cache: "no-store" },
    );
  } catch (err) {
    throw err instanceof TypeError
      ? err
      : new TypeError("Network request failed");
  }
  return parseApiResponse<RefreshResponse>(res);
}

export const REGIONS = [
  "na1",
  "euw1",
  "eun1",
  "kr",
  "br1",
  "la1",
  "la2",
  "jp1",
  "oc1",
  "tr1",
  "ru",
  "ph2",
  "sg2",
  "th2",
  "tw2",
  "vn2",
];

export { API_URL };
