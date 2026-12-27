export type LiveRank = {
  tier: string;
  division?: string;
  label: string;
};

export type LivePlayer = {
  id: string;
  /** Null when Riot hides the player's name. */
  riotId: string | null;
  region: string;
  championId: number;
  championName: string;
  championKey: string;
  spells: [string, string];
  teamId: 100 | 200;
  rank: LiveRank;
  /** Recent record with this champion. Only known for the searched player. */
  record: { games: number; wins: number } | null;
  isSelf: boolean;
};

export type LiveAlert = {
  id: string;
  text: string;
};

export type LiveGame = {
  gameId: number;
  queueId: number;
  queueLabel: string;
  /** Null while the match is still loading. Measured at `fetchedAt`. */
  durationSeconds: number | null;
  fetchedAt: string;
  blueRank: LiveRank;
  redRank: LiveRank;
  alerts: LiveAlert[];
  blue: LivePlayer[];
  red: LivePlayer[];
};

export type LiveGameStatus = "in_game" | "not_in_game" | "unavailable";
