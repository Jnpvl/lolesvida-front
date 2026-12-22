import type { DashboardResponse } from "./api";
import { championIconUrl } from "./ddragon";
import { buildMockDashboard } from "./mock-dashboard";
import { formatStreak, streakOf, winrateOf } from "./stats";
import { formatTierRank, pickSoloFlex, type LeagueEntry } from "./ranks";

export type CompareSide = {
  riotId: string;
  region: string;
  profileIconUrl?: string;
  summonerLevel: number;
  rankLabel: string;
  rankScore: number;
  winrate: number;
  avgKda: number;
  csPerMin: number;
  streakLabel: string;
  streakScore: number;
  topChamps: Array<{
    championKey: string;
    championName: string;
    iconUrl: string;
    games: number;
    winrate: number;
  }>;
};

export type CompareMetricKey =
  | "rank"
  | "winrate"
  | "kda"
  | "cs"
  | "streak";

export type CompareResult = {
  a: CompareSide;
  b: CompareSide;
  leaders: Record<CompareMetricKey, "a" | "b" | "tie">;
};

const TIER_SCORE: Record<string, number> = {
  IRON: 0,
  BRONZE: 4,
  SILVER: 8,
  GOLD: 12,
  PLATINUM: 16,
  EMERALD: 20,
  DIAMOND: 24,
  MASTER: 28,
  GRANDMASTER: 30,
  CHALLENGER: 32,
};

const DIV_SCORE: Record<string, number> = {
  IV: 0,
  III: 1,
  II: 2,
  I: 3,
};

function rankScore(entry?: LeagueEntry): number {
  if (!entry?.tier) return -1;
  const tier = TIER_SCORE[entry.tier.toUpperCase()] ?? 0;
  const div = entry.rank ? (DIV_SCORE[entry.rank.toUpperCase()] ?? 0) : 0;
  const lp = entry.leaguePoints ?? 0;
  return tier + div + lp / 100;
}

function sideFromDashboard(data: DashboardResponse): CompareSide {
  const { solo } = pickSoloFlex(data.rank);
  const pool = data.pool.all;
  const wins = pool.reduce((n, row) => n + row.wins, 0);
  const games = pool.reduce((n, row) => n + row.games, 0);
  const weightedKda =
    games > 0
      ? pool.reduce((n, row) => n + row.kda * row.games, 0) / games
      : 0;
  const csRows = pool.filter((row) => row.csPerMin != null);
  const csGames = csRows.reduce((n, row) => n + row.games, 0);
  const csPerMin =
    csGames > 0
      ? csRows.reduce((n, row) => n + (row.csPerMin ?? 0) * row.games, 0) /
        csGames
      : 0;

  // Deterministic recent streak from pool winrates (demo).
  const tiltWr = data.tilt.tilt.recentWinrate;
  const streakBits = [tiltWr >= 50, tiltWr >= 48, tiltWr >= 52, tiltWr >= 45];
  const streak = streakOf(streakBits);
  const streakScore =
    streak.count === 0
      ? 0
      : streak.kind === "win"
        ? streak.count
        : -streak.count;

  const topChamps = [...pool]
    .sort((a, b) => b.games - a.games || b.winrate - a.winrate)
    .slice(0, 3)
    .map((row) => ({
      championKey: row.championKey,
      championName: row.championName,
      iconUrl: row.iconUrl || championIconUrl(row.championKey),
      games: row.games,
      winrate: row.winrate,
    }));

  return {
    riotId: data.meta.riotId,
    region: data.meta.region,
    profileIconUrl: data.meta.profileIconUrl,
    summonerLevel: data.meta.summonerLevel ?? 30,
    rankLabel: formatTierRank(
      solo ?? { queueType: "RANKED_SOLO_5x5", tier: undefined },
    ),
    rankScore: rankScore(solo),
    winrate: games > 0 ? winrateOf(wins, games - wins) : 0,
    avgKda: Math.round(weightedKda * 100) / 100,
    csPerMin: Math.round(csPerMin * 10) / 10,
    streakLabel: formatStreak(streak),
    streakScore,
    topChamps,
  };
}

function leader(
  a: number,
  b: number,
): "a" | "b" | "tie" {
  if (Math.abs(a - b) < 0.05) return "tie";
  return a > b ? "a" : "b";
}

export function compareFromDashboards(
  dashA: DashboardResponse,
  dashB: DashboardResponse,
): CompareResult {
  const a = sideFromDashboard(dashA);
  const b = sideFromDashboard(dashB);
  return {
    a,
    b,
    leaders: {
      rank: leader(a.rankScore, b.rankScore),
      winrate: leader(a.winrate, b.winrate),
      kda: leader(a.avgKda, b.avgKda),
      cs: leader(a.csPerMin, b.csPerMin),
      streak: leader(a.streakScore, b.streakScore),
    },
  };
}

export function buildCompare(
  aRiotId: string,
  aRegion: string,
  bRiotId: string,
  bRegion: string,
): CompareResult {
  return compareFromDashboards(
    buildMockDashboard(aRiotId, aRegion),
    buildMockDashboard(bRiotId, bRegion),
  );
}

export const COMPARE_QUICK_PAIRS: Array<{
  label: string;
  aRiotId: string;
  aRegion: string;
  bRiotId: string;
  bRegion: string;
}> = [
  {
    label: "lolesvida#0000 · LAN vs Faker#KR1 · KR",
    aRiotId: "lolesvida#0000",
    aRegion: "la1",
    bRiotId: "Faker#KR1",
    bRegion: "kr",
  },
  {
    label: "lolesvida#0000 · LAN vs Caps#EUW · EUW",
    aRiotId: "lolesvida#0000",
    aRegion: "la1",
    bRiotId: "Caps#EUW",
    bRegion: "euw1",
  },
];
