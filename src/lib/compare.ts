import type { DashboardResponse } from "./api";
import { championIconUrl } from "./ddragon";
import { formatStreak, summarizeMatches } from "./stats";
import { formatTierRank, pickSoloFlex, type LeagueEntry } from "./ranks";

export type CompareSide = {
  riotId: string;
  region: string;
  profileIconUrl: string | null;
  summonerLevel: number | null;
  /** Matches behind the averages, remakes excluded. */
  games: number;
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
  GRANDMASTER: 128,
  CHALLENGER: 228,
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
  const matches = data.matchHistory.filter((match) => !match.remake);
  const summary = summarizeMatches(matches);
  const { streak } = summary;

  const topChamps = [...data.pool.all]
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
    summonerLevel: data.meta.summonerLevel,
    games: matches.length,
    rankLabel: formatTierRank(
      solo ?? { queueType: "RANKED_SOLO_5x5", tier: undefined },
    ),
    rankScore: rankScore(solo),
    winrate: summary.winrate,
    avgKda: summary.avgKda,
    csPerMin: summary.avgCsPerMin,
    streakLabel: formatStreak(streak),
    streakScore: streak.kind === "win" ? streak.count : -streak.count,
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
  // A side without matches has no averages to win or lose with.
  const played = (x: number, y: number) =>
    a.games > 0 && b.games > 0 ? leader(x, y) : "tie";
  return {
    a,
    b,
    leaders: {
      rank: leader(a.rankScore, b.rankScore),
      winrate: played(a.winrate, b.winrate),
      kda: played(a.avgKda, b.avgKda),
      cs: played(a.csPerMin, b.csPerMin),
      streak: played(a.streakScore, b.streakScore),
    },
  };
}
