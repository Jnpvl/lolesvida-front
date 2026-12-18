/** Contract for match history and frequent teammates.
 * Shapes stay stable so a future `lolesvida-api` payload can replace the mock. */

export type MatchQueue = "Solo/Duo" | "Flex" | "ARAM";

export type PlayerRole = "Top" | "Jungla" | "Mid" | "ADC" | "Soporte";

export type DuoTag = "winning_duo" | "neutral" | "trap_duo";

export type MatchParticipant = {
  riotId: string;
  region: string;
  championId: number;
  championName: string;
  championKey: string;
  teamId: 100 | 200;
  role: PlayerRole;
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
  usualRole: PlayerRole;
  tag: DuoTag;
  lastPlayedTogetherAt: string;
};
