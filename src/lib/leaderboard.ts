import type { ApexTier } from "./riot/challenger-sample";

export type LeaderboardQueue = "Solo/Duo" | "Flex";
export type LeaderboardTierFilter = "ALL" | ApexTier;

export const LEADERBOARD_QUEUES: LeaderboardQueue[] = ["Solo/Duo", "Flex"];

export const LEADERBOARD_TIERS: { value: LeaderboardTierFilter; label: string }[] =
  [
    { value: "ALL", label: "Todos" },
    { value: "CHALLENGER", label: "Retador" },
    { value: "GRANDMASTER", label: "Gran maestro" },
    { value: "MASTER", label: "Maestro" },
  ];

export type LeaderboardRow = {
  id: string;
  /** Position inside the selected list, by tier and LP. */
  position: number;
  riotId: string;
  region: string;
  tier: ApexTier;
  leaguePoints: number;
  wins: number;
  losses: number;
  /** Champions with the most mastery. Null when they were not loaded. */
  topChamps: Array<{
    championKey: string;
    championName: string;
    iconUrl: string;
  }> | null;
};

export type LeaderboardPayload = {
  rows: LeaderboardRow[];
  /** True when Riot's limits left players out. */
  partial: boolean;
};
