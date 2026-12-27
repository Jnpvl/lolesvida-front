/** Latest matches a profile loads, across Solo/Duo, Flex and ARAM together. */
export const PROFILE_MATCHES = 20;

export type MatchQueue = "Solo/Duo" | "Flex" | "ARAM";

export type PlayerRole = "Top" | "Jungla" | "Mid" | "ADC" | "Soporte";

export type DuoTag = "winning_duo" | "neutral" | "trap_duo";

export type MatchParticipant = {
  /** Null when Riot hides the player's name. */
  riotId: string | null;
  region: string;
  championId: number;
  championName: string;
  championKey: string;
  teamId: 100 | 200;
  /** Null in ARAM and when Riot reports no lane. */
  role: PlayerRole | null;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  damage: number;
  items: number[];
  spells: [string, string];
  profileIconId: number;
  isSelf: boolean;
};

export type MatchHistoryMatch = {
  matchId: string;
  queue: MatchQueue;
  queueId: 420 | 440 | 450;
  /** Remakes stay in the list but never count towards any stat. */
  remake: boolean;
  win: boolean;
  championId: number;
  championName: string;
  championKey: string;
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  csPerMin: number;
  killParticipation: number;
  damage: number;
  durationSeconds: number;
  /** End of the match. */
  playedAt: string;
  items: number[];
  spells: [string, string];
  participants: MatchParticipant[];
};

export type FrequentTeammate = {
  riotId: string;
  region: string;
  profileIconId: number;
  gamesTogether: number;
  wins: number;
  losses: number;
  winrate: number;
  /** Null when you only shared matches without lanes. */
  usualRole: PlayerRole | null;
  tag: DuoTag;
  lastPlayedTogetherAt: string;
};
