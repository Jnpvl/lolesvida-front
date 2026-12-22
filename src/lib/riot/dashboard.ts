import type { DashboardResponse } from "../api";
import { DDRAGON_VERSION, PATCH_DISPLAY, profileIconUrl } from "../ddragon";
import { retosLabel } from "../labels";
import { buildProfileModules } from "../history";
import { buildLiveGame } from "../live-game";
import { buildMockDashboard, DEMO_PROFILES } from "../mock-dashboard";
import { normalizeRegion } from "../regions";
import {
  buildAppChallenges,
  buildPatchImpact,
  buildPool,
  buildTeammates,
  buildTilt,
  matchToHistory,
} from "./analysis";
import {
  canUseRiot,
  mapPool,
  riotGet,
  riotKeyState,
} from "./client";
import { loadChampionIndex } from "./ddragon-index";
import { isRiotAuthError, isRiotNotFound, RiotHttpError } from "./errors";
import { loadLiveGame } from "./live";
import { platformUrl, regionalUrl } from "./routing";
import type {
  RiotAccount,
  RiotChallengePlayer,
  RiotLeagueEntry,
  RiotMastery,
  RiotMatch,
  RiotSummoner,
} from "./types";

const MATCH_COUNT = 16;

function isDemoProfile(riotId: string, region: string): boolean {
  const id = riotId.trim().toLowerCase();
  const platform = region.trim().toLowerCase();
  return DEMO_PROFILES.some(
    (row) =>
      row.riotId.toLowerCase() === id && row.region.toLowerCase() === platform,
  );
}

function withMockMeta(riotId: string, region: string): DashboardResponse {
  const mock = buildMockDashboard(riotId, region);
  const modules = buildProfileModules(
    mock.meta.riotId,
    mock.meta.region,
    mock.meta.profileIconId ?? 29,
  );
  return {
    ...mock,
    meta: {
      ...mock.meta,
      usingMockData: true,
      dataSource: "mock",
      briefSummary: mock.meta.briefSummary,
    },
    matchHistory: modules.matchHistory,
    teammates: modules.teammates,
    liveGame: buildLiveGame(mock.meta.riotId, mock.meta.region),
  };
}

export async function loadDashboardPayload(
  riotId: string,
  region: string,
): Promise<DashboardResponse> {
  const platform = normalizeRegion(region);
  const id = riotId.trim();
  const state = riotKeyState();
  if (state !== "live" || !canUseRiot()) {
    return withMockMeta(id, platform);
  }

  try {
    return await buildLiveDashboard(id, platform);
  } catch (err) {
    if (isRiotAuthError(err)) {
      return withMockMeta(id, platform);
    }
    if (isRiotNotFound(err) && isDemoProfile(id, platform)) {
      return withMockMeta(id, platform);
    }
    throw err;
  }
}

async function buildLiveDashboard(
  riotId: string,
  platform: string,
): Promise<DashboardResponse> {
  const hash = riotId.lastIndexOf("#");
  if (hash <= 0) {
    throw new RiotHttpError("Riot ID inválido", 400, "invalid_riot_id");
  }
  const gameName = riotId.slice(0, hash).trim();
  const tagLine = riotId.slice(hash + 1).trim();

  const account = await riotGet<RiotAccount>(
    regionalUrl(
      platform,
      `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
    ),
    { ttlSeconds: 300 },
  );
  if (!account) {
    throw new RiotHttpError("Jugador no encontrado", 404, "riot_not_found");
  }

  const canonicalId = `${account.gameName}#${account.tagLine}`;
  const { byId } = await loadChampionIndex();

  const [summoner, league, mastery, challenges, matchIds] = await Promise.all([
    riotGet<RiotSummoner>(
      platformUrl(
        platform,
        `/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(account.puuid)}`,
      ),
      { ttlSeconds: 180 },
    ),
    riotGet<RiotLeagueEntry[]>(
      platformUrl(
        platform,
        `/lol/league/v4/entries/by-puuid/${encodeURIComponent(account.puuid)}`,
      ),
      { ttlSeconds: 120 },
    ),
    riotGet<RiotMastery[]>(
      platformUrl(
        platform,
        `/lol/champion-mastery/v4/champion-masteries/by-puuid/${encodeURIComponent(account.puuid)}`,
      ),
      { ttlSeconds: 180 },
    ),
    riotGet<RiotChallengePlayer>(
      platformUrl(
        platform,
        `/lol/challenges/v1/player-data/${encodeURIComponent(account.puuid)}`,
      ),
      { ttlSeconds: 300, allow404: true },
    ),
    riotGet<string[]>(
      regionalUrl(
        platform,
        `/lol/match/v5/matches/by-puuid/${encodeURIComponent(account.puuid)}/ids?start=0&count=${MATCH_COUNT}`,
      ),
      { ttlSeconds: 60 },
    ),
  ]);

  const ids = matchIds ?? [];
  const rawMatches = await mapPool(ids, async (matchId) => {
    try {
      return await riotGet<RiotMatch>(
        regionalUrl(
          platform,
          `/lol/match/v5/matches/${encodeURIComponent(matchId)}`,
        ),
        { ttlSeconds: 3600 },
      );
    } catch {
      return null;
    }
  });

  const matches = rawMatches
    .filter((row): row is RiotMatch => Boolean(row))
    .map((row) => matchToHistory(row, account.puuid, platform, byId))
    .filter((row): row is NonNullable<typeof row> => Boolean(row))
    .sort(
      (a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime(),
    );

  const pool = buildPool(matches, mastery ?? []);
  const tilt = buildTilt(matches);
  const teammates = buildTeammates(matches, platform);
  const liveGame = await loadLiveGame(
    account.puuid,
    canonicalId,
    platform,
    matches.map((m) => ({ championId: m.championId, win: m.win })),
  ).catch(() => null);

  const officialLevel = challenges?.totalPoints?.level ?? null;
  const closest = [...(challenges?.challenges ?? [])]
    .filter((row) => (row.percentile ?? 0) >= 50 && row.level)
    .sort((a, b) => (b.percentile ?? 0) - (a.percentile ?? 0))
    .slice(0, 3)
    .map((row) => ({
      challengeId: row.challengeId,
      level: row.level ?? "",
      value: row.value ?? 0,
      percentile: Math.round((row.percentile ?? 0) * 10) / 10,
      note: `Percentil ${Math.round(row.percentile ?? 0)}`,
    }));

  const profileIconId = summoner?.profileIconId ?? 29;
  const mains = pool.mains.length;
  const wr =
    pool.summary.analyzedGames > 0
      ? Math.round(
          (pool.all.reduce((n, row) => n + row.wins, 0) /
            pool.summary.analyzedGames) *
            1000,
        ) / 10
      : 0;

  return {
    meta: {
      riotId: canonicalId,
      region: platform,
      puuid: account.puuid,
      usingMockData: false,
      dataSource: "riot",
      patchVersion: PATCH_DISPLAY,
      dataDragonVersion: DDRAGON_VERSION,
      matchCount: matches.length,
      lastSync: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      nextRefreshAt: new Date(Date.now() + 15_000).toISOString(),
      refreshCooldownSeconds: 15,
      refreshAvailable: true,
      profileIconId,
      profileIconUrl: profileIconUrl(profileIconId),
      summonerLevel: summoner?.summonerLevel ?? 1,
      briefSummary: `${mains} mains · WR ${wr}% · ${matches.length} partidas`,
    },
    rank: (league ?? []).map((entry) => ({
      queueType: entry.queueType,
      tier: entry.tier,
      rank: entry.rank,
      leaguePoints: entry.leaguePoints,
      wins: entry.wins,
      losses: entry.losses,
    })),
    pool,
    tilt,
    challenges: {
      official: {
        title: officialLevel ? retosLabel(officialLevel) : "Retos",
        totalLevel: officialLevel,
        totalPoints: challenges?.totalPoints?.current ?? null,
        totalMax: challenges?.totalPoints?.max ?? null,
        closestToNextTier: closest,
      },
      app: buildAppChallenges(matches, pool, tilt),
    },
    patchImpact: buildPatchImpact(pool),
    matchHistory: matches,
    teammates,
    liveGame,
  };
}
