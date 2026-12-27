import type { DashboardResponse } from "../api";
import { profileIconUrl } from "../ddragon";
import { retosLabel } from "../labels";
import type { LiveGame, LiveGameStatus } from "../live-game-types";
import type { PatchNotes } from "../patch-types";
import { winrateOf } from "../stats";
import { loadAccount } from "./account";
import {
  buildAppChallenges,
  buildPatchImpact,
  buildPool,
  buildTeammates,
  buildTilt,
  matchToHistory,
} from "./analysis";
import { assertRiotKey, riotGet } from "./client";
import { championsById } from "./ddragon-index";
import { isRiotKeyUnavailable } from "./errors";
import { loadLiveGame } from "./live";
import { loadMatches, loadMatchIds, newestFirst } from "./matches";
import { loadPatchNotes } from "./patch-notes";
import { platformUrl } from "./routing";
import type {
  RiotChallengeConfig,
  RiotChallengePlayer,
  RiotLeagueEntry,
  RiotMastery,
  RiotSummoner,
} from "./types";

/** Covers the last 50 with room for a few remakes, inside the 2-minute budget. */
const PROFILE_MATCHES = 55;
const QUEUE_IDS = [420, 440, 450];

const CHALLENGE_LEVELS = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
];
/** Ids 0 to 5 are Riot's category totals, not challenges. */
const LAST_CATEGORY_ID = 5;

/** Optional sections report themselves as missing instead of failing the page. */
async function optional<T>(task: Promise<T>): Promise<T | null> {
  try {
    return await task;
  } catch (err) {
    if (isRiotKeyUnavailable(err)) throw err;
    return null;
  }
}

function trimChallengeConfig(rows: RiotChallengeConfig[]): RiotChallengeConfig[] {
  return rows.map((row) => ({
    id: row.id,
    localizedNames: { es_MX: { name: row.localizedNames?.es_MX?.name } },
    thresholds: row.thresholds,
  }));
}

function closestChallenges(
  player: RiotChallengePlayer | null,
  config: RiotChallengeConfig[] | null,
): DashboardResponse["challenges"]["official"]["closestToNextTier"] {
  const configById = new Map(config?.map((row) => [row.id, row]));
  return (player?.challenges ?? [])
    .flatMap((row) => {
      const info = configById.get(row.challengeId);
      const name = info?.localizedNames?.es_MX?.name;
      if (row.challengeId <= LAST_CATEGORY_ID || !name) return [];
      const value = row.value ?? 0;
      const current = CHALLENGE_LEVELS.indexOf(row.level ?? "");
      const nextLevel = CHALLENGE_LEVELS.slice(current + 1).find(
        (level) => (info?.thresholds?.[level] ?? 0) > value,
      );
      const target = nextLevel ? info?.thresholds?.[nextLevel] : undefined;
      if (!nextLevel || !target || value <= 0) return [];
      return [
        {
          challengeId: row.challengeId,
          name,
          level: row.level ?? "",
          nextLevel,
          value,
          target,
          percent: Math.floor((value / target) * 100),
        },
      ];
    })
    .sort((a, b) => b.value / b.target - a.value / a.target)
    .slice(0, 3);
}

export type DashboardOptions = {
  matchCount?: number;
  /** Skip live game, challenges, mastery and patch notes. */
  light?: boolean;
};

export async function loadDashboardPayload(
  riotId: string,
  platform: string,
  { matchCount = PROFILE_MATCHES, light = false }: DashboardOptions = {},
): Promise<DashboardResponse> {
  assertRiotKey();
  const account = await loadAccount(riotId, platform);
  const puuid = encodeURIComponent(account.puuid);
  const skipped = Promise.resolve(null);

  const [
    summoner,
    league,
    idLists,
    championIndex,
    mastery,
    challenges,
    challengeConfig,
    notes,
  ] = await Promise.all([
    riotGet<RiotSummoner>(
      platformUrl(platform, `/lol/summoner/v4/summoners/by-puuid/${puuid}`),
      { ttlSeconds: 180, allow404: true },
    ),
    riotGet<RiotLeagueEntry[]>(
      platformUrl(platform, `/lol/league/v4/entries/by-puuid/${puuid}`),
      { ttlSeconds: 120 },
    ),
    Promise.all(
      QUEUE_IDS.map((queue) =>
        loadMatchIds(platform, account.puuid, queue, matchCount),
      ),
    ),
    championsById(),
    light
      ? skipped
      : optional(
          riotGet<RiotMastery[]>(
            platformUrl(
              platform,
              `/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}`,
            ),
            { ttlSeconds: 180 },
          ),
        ),
    light
      ? skipped
      : optional(
          riotGet<RiotChallengePlayer>(
            platformUrl(platform, `/lol/challenges/v1/player-data/${puuid}`),
            { ttlSeconds: 300, allow404: true },
          ),
        ),
    light
      ? skipped
      : optional(
          riotGet<RiotChallengeConfig[]>(
            platformUrl(platform, "/lol/challenges/v1/challenges/config"),
            { ttlSeconds: 86_400, persist: true, trim: trimChallengeConfig },
          ),
        ),
    light ? skipped : loadPatchNotes(),
  ]);

  const ids = newestFirst(idLists.flat()).slice(0, matchCount);
  const loaded = await loadMatches(platform, ids);
  const history = loaded.values
    .map((row) => matchToHistory(row, account.puuid, platform, championIndex))
    .filter((row) => row !== null)
    .sort((a, b) => Date.parse(b.playedAt) - Date.parse(a.playedAt));
  const counted = history.filter((match) => !match.remake);

  let liveGame: LiveGame | null = null;
  let liveGameStatus: LiveGameStatus = "unavailable";
  if (!light) {
    const live = await optional(
      loadLiveGame(account.puuid, platform, history).then((game) => ({ game })),
    );
    if (live) {
      liveGame = live.game;
      liveGameStatus = live.game ? "in_game" : "not_in_game";
    }
  }

  const pool = buildPool(counted, mastery);
  const wins = counted.filter((match) => match.win).length;
  const totalLevel = challenges?.totalPoints?.level ?? null;
  const profileIconId = summoner?.profileIconId ?? null;

  return {
    meta: {
      riotId: `${account.gameName}#${account.tagLine}`,
      region: platform,
      puuid: account.puuid,
      patchVersion: (notes as PatchNotes | null)?.version ?? null,
      matchCount: history.length,
      requestedMatches: ids.length,
      remakes: history.length - counted.length,
      lastUpdatedAt: new Date().toISOString(),
      profileIconId,
      profileIconUrl: profileIconId === null ? null : profileIconUrl(profileIconId),
      summonerLevel: summoner?.summonerLevel ?? null,
      briefSummary:
        counted.length > 0
          ? `${pool.mains.length} ${pool.mains.length === 1 ? "main" : "mains"} · WR ${winrateOf(wins, counted.length - wins)}% · ${counted.length} partidas`
          : "Sin partidas recientes de Solo/Duo, Flex o ARAM",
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
    tilt: buildTilt(counted),
    challenges: {
      official: {
        available: challenges !== null,
        title: retosLabel(totalLevel),
        totalLevel,
        totalPoints: challenges?.totalPoints?.current ?? null,
        totalMax: challenges?.totalPoints?.max ?? null,
        closestToNextTier: closestChallenges(challenges, challengeConfig),
      },
      app: buildAppChallenges(counted, pool),
    },
    patchImpact: buildPatchImpact(pool, notes),
    matchHistory: history,
    teammates: buildTeammates(counted, platform),
    liveGame,
    liveGameStatus,
  };
}

/** Partial results must not stay in the shared cache. */
export function isPartialDashboard(data: DashboardResponse): boolean {
  return (
    data.meta.matchCount < data.meta.requestedMatches ||
    data.liveGameStatus === "unavailable"
  );
}
