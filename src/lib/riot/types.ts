export type RiotAccount = {
  puuid: string;
  gameName: string;
  tagLine: string;
};

export type RiotSummoner = {
  puuid: string;
  profileIconId: number;
  summonerLevel: number;
  id?: string;
};

export type RiotLeagueEntry = {
  queueType: string;
  tier?: string;
  rank?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
  puuid?: string;
};

export type RiotLeagueItem = {
  puuid?: string;
  leaguePoints: number;
  wins: number;
  losses: number;
};

export type RiotLeagueList = {
  tier: string;
  queue: string;
  entries: RiotLeagueItem[];
};

export type RiotMastery = {
  championId: number;
  championLevel: number;
  championPoints: number;
};

export type RiotChallengePlayer = {
  totalPoints?: {
    level?: string;
    current?: number;
    max?: number;
    percentile?: number;
  };
  challenges?: Array<{
    challengeId: number;
    level?: string;
    value?: number;
    percentile?: number;
  }>;
  preferences?: { title?: string };
};

export type RiotChallengeConfig = {
  id: number;
  localizedNames?: Record<string, { name?: string }>;
  thresholds?: Record<string, number>;
};

export type RiotSpectator = {
  gameId: number;
  gameStartTime: number;
  gameQueueConfigId: number;
  participants: Array<{
    puuid?: string;
    riotId?: string;
    riotIdGameName?: string;
    riotIdTagline?: string;
    championId: number;
    spell1Id: number;
    spell2Id: number;
    teamId: 100 | 200;
    bot?: boolean;
  }>;
};

export type RiotMatchParticipant = {
  puuid: string;
  riotIdGameName?: string;
  riotIdTagline?: string;
  riotId?: string;
  championId: number;
  championName: string;
  /** Riot sets this on every participant of a remake. */
  gameEndedInEarlySurrender?: boolean;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  totalDamageDealtToChampions: number;
  champLevel: number;
  win: boolean;
  teamId: 100 | 200;
  teamPosition?: string;
  individualPosition?: string;
  profileIcon: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  summoner1Id: number;
  summoner2Id: number;
  perks?: {
    styles?: Array<{
      description?: string;
      style: number;
      selections?: Array<{ perk: number }>;
    }>;
  };
};

export type RiotMatch = {
  metadata: { matchId: string; participants: string[] };
  info: {
    gameCreation: number;
    gameDuration: number;
    gameEndTimestamp?: number;
    queueId: number;
    participants: RiotMatchParticipant[];
    teams?: Array<{ teamId: number; bans?: Array<{ championId: number }> }>;
  };
};

export type RiotTimeline = {
  info?: {
    frames?: Array<{
      timestamp: number;
      events?: Array<{
        type: string;
        timestamp: number;
        participantId?: number;
        itemId?: number;
        skillSlot?: number;
      }>;
    }>;
    participants?: Array<{ participantId: number; puuid: string }>;
  };
};
