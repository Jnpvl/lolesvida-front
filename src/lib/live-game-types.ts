import type { PlayerRole } from "./history-types";

/** Brief label shown on each live-game row. */
export type LivePlayerTag = "main" | "streak" | "first_time" | "tilt";

export const LIVE_TAG_LABEL: Record<LivePlayerTag, string> = {
  main: "Main real",
  streak: "En racha",
  first_time: "Primera vez",
  tilt: "En tilt",
};

export type LiveRank = {
  tier: string;
  division?: string;
  label: string;
};

/** One summoner in the current 5v5, already ordered by role in `LiveGame`. */
export type LivePlayer = {
  riotId: string;
  region: string;
  championId: number;
  championName: string;
  championKey: string;
  spells: [string, string];
  role: PlayerRole;
  teamId: 100 | 200;
  rank: LiveRank;
  championGames: number;
  championWins: number;
  championWinrate: number;
  tag: LivePlayerTag;
  isSelf: boolean;
};

export type LiveAlert = {
  id: string;
  text: string;
};

/**
 * View model for the En vivo tab.
 * `lolesvida-api` can fill this from spectator-v5 plus league/champion stats.
 */
export type LiveGame = {
  gameId: number;
  queueId: number;
  queueLabel: string;
  /** Seconds elapsed since `gameStartTime`. Frozen at fetch time. */
  durationSeconds: number;
  blueRank: LiveRank;
  redRank: LiveRank;
  alerts: LiveAlert[];
  /** Top → Soporte. */
  blue: LivePlayer[];
  red: LivePlayer[];
};

/**
 * Riot spectator-v5 `CurrentGameInfo`, trimmed to the fields this screen reads.
 * https://developer.riotgames.com/apis#spectator-v5
 */
export type SpectatorCurrentGame = {
  gameId: number;
  /** Epoch milliseconds, as returned by spectator-v5. */
  gameStartTime: number;
  gameQueueConfigId: number;
  participants: SpectatorParticipant[];
};

/** Riot spectator-v5 `CurrentGameParticipant`. */
export type SpectatorParticipant = {
  puuid?: string;
  riotId: string;
  championId: number;
  spell1Id: number;
  spell2Id: number;
  teamId: 100 | 200;
  bot?: boolean;
  championKey?: string;
  championName?: string;
};

/**
 * Stats spectator-v5 does not include. Joined by `lolesvida-api`
 * from league-v4 and the local match history.
 */
export type LivePlayerStats = {
  riotId: string;
  region: string;
  role: PlayerRole;
  tier?: string;
  division?: string;
  championGames: number;
  championWins: number;
  tag?: LivePlayerTag;
  isSelf?: boolean;
};
