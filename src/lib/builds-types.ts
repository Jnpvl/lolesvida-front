import type { PlayerRole } from "./history-types";

export type SkillLetter = "Q" | "W" | "E" | "R";

export type BuildItem = { id: number; name: string };
export type BuildRune = { name: string; iconUrl: string };

export type ChallengerBuild = {
  starters: BuildItem[];
  boots: BuildItem | null;
  /** Items held when the match ended, boots aside. */
  items: BuildItem[];
  primaryTree: string;
  secondaryTree: string;
  keystone: BuildRune | null;
  primaryRunes: BuildRune[];
  secondaryRunes: BuildRune[];
  spells: [string, string];
  skillOrder: SkillLetter[];
  skillPriority: string | null;
  games: number;
  wins: number;
};

/** What the numbers of a Challenger sample are based on. */
export type SampleInfo = {
  region: string;
  players: number;
  matches: number;
  /** True when Riot's limits cut the sample short. */
  partial: boolean;
};

export type ChampionMatchup = {
  championKey: string;
  championName: string;
  games: number;
  wins: number;
};

export type BuildsPayload = {
  championKey: string;
  championName: string;
  sample: SampleInfo;
  games: number;
  wins: number;
  bans: number;
  builds: ChallengerBuild[];
  matchups: ChampionMatchup[];
};

export type MetaRow = {
  championKey: string;
  championName: string;
  role: PlayerRole | null;
  games: number;
  wins: number;
  /** Null below the minimum number of games. */
  winrate: number | null;
  pickrate: number;
  banrate: number;
};

export type MetaPayload = { sample: SampleInfo; rows: MetaRow[] };
