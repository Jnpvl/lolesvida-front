import type { SkillLetter } from "./champion-detail";

export type ChallengerBuild = {
  starters: number[];
  boots: number;
  core: number[];
  primaryTree: string;
  secondaryTree: string;
  keystone: { name: string; iconUrl: string };
  primaryRunes: Array<{ name: string; iconUrl: string }>;
  secondaryRunes: Array<{ name: string; iconUrl: string }>;
  spells: [string, string];
  summonerIcons: [string, string];
  skillOrder: SkillLetter[];
  skillPriority: string;
  games: number;
  wins: number;
  winrate: number;
};

export type BuildsPayload = {
  championKey: string;
  championName: string;
  region: string;
  usingMockData: boolean;
  dataSource: "riot" | "mock";
  keyState: "live" | "pending" | "expired";
  sampledGames: number;
  builds: ChallengerBuild[];
  notice?: string;
};
