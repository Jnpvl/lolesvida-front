import { championIconUrl } from "./ddragon";
import { CHAMP_BY_KEY } from "./game-catalog";
import { challengeTierEs } from "./labels";
import { SEARCH_REGIONS } from "./regions";

export type LeaderboardRegion = (typeof SEARCH_REGIONS)[number]["label"];
export type LeaderboardQueue = "Solo/Duo" | "Flex";
export type LeaderboardTierFilter =
  | "Todos"
  | "Retador"
  | "Gran Maestro"
  | "Maestro";

export const LEADERBOARD_REGIONS: LeaderboardRegion[] = [
  "LAN",
  "LAS",
  "NA",
  "KR",
  "EUW",
  "BR",
];

export const LEADERBOARD_QUEUES: LeaderboardQueue[] = ["Solo/Duo", "Flex"];

export const LEADERBOARD_TIERS: LeaderboardTierFilter[] = [
  "Todos",
  "Retador",
  "Gran Maestro",
  "Maestro",
];

export type LeaderboardChamp = {
  championKey: string;
  championName: string;
  iconUrl: string;
};

export type LeaderboardRow = {
  id: string;
  position: number;
  riotId: string;
  region: string;
  regionLabel: LeaderboardRegion;
  queue: LeaderboardQueue;
  tier: "CHALLENGER" | "GRANDMASTER" | "MASTER";
  leaguePoints: number;
  wins: number;
  losses: number;
  topChamps: LeaderboardChamp[];
};

type Seed = {
  riotId: string;
  regionLabel: LeaderboardRegion;
  queue: LeaderboardQueue;
  tier: LeaderboardRow["tier"];
  lp: number;
  wins: number;
  losses: number;
  champs: string[];
};

const REGION_PLATFORM: Record<LeaderboardRegion, string> = {
  LAN: "la1",
  LAS: "la2",
  NA: "na1",
  KR: "kr",
  EUW: "euw1",
  BR: "br1",
};

const SEEDS: Seed[] = [
  {
    riotId: "NexusKing#LAN1",
    regionLabel: "LAN",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1248,
    wins: 312,
    losses: 268,
    champs: ["Ahri", "Syndra", "Azir"],
  },
  {
    riotId: "FizzMain#0001",
    regionLabel: "LAN",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1102,
    wins: 289,
    losses: 251,
    champs: ["Fizz", "Yone", "Sylas"],
  },
  {
    riotId: "lolesvida#0000",
    regionLabel: "LAN",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 742,
    wins: 198,
    losses: 176,
    champs: ["Fizz", "Ashe", "Malzahar"],
  },
  {
    riotId: "MidDiff#LAN",
    regionLabel: "LAN",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 611,
    wins: 176,
    losses: 162,
    champs: ["Viktor", "Orianna", "Ahri"],
  },
  {
    riotId: "PoolClean#NA",
    regionLabel: "NA",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1310,
    wins: 340,
    losses: 290,
    champs: ["LeeSin", "Viego", "Graves"],
  },
  {
    riotId: "ADCGod#NA1",
    regionLabel: "NA",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1188,
    wins: 301,
    losses: 262,
    champs: ["Jinx", "Kaisa", "Zeri"],
  },
  {
    riotId: "SuppCarry#NA",
    regionLabel: "NA",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 820,
    wins: 210,
    losses: 188,
    champs: ["Thresh", "Rakan", "Nautilus"],
  },
  {
    riotId: "TopIsland#NA",
    regionLabel: "NA",
    queue: "Solo/Duo",
    tier: "MASTER",
    lp: 412,
    wins: 154,
    losses: 141,
    champs: ["Camille", "Gwen", "Sett"],
  },
  {
    riotId: "KrClimb#KR1",
    regionLabel: "KR",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1488,
    wins: 401,
    losses: 340,
    champs: ["Azir", "Sylas", "Ahri"],
  },
  {
    riotId: "한숨#KR",
    regionLabel: "KR",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1366,
    wins: 355,
    losses: 301,
    champs: ["Yone", "Yasuo", "Sylas"],
  },
  {
    riotId: "정글왕#KR2",
    regionLabel: "KR",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 901,
    wins: 244,
    losses: 215,
    champs: ["Viego", "LeeSin", "Elise"],
  },
  {
    riotId: "EUWPrime#EUW",
    regionLabel: "EUW",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1295,
    wins: 328,
    losses: 279,
    champs: ["Orianna", "Viktor", "Syndra"],
  },
  {
    riotId: "BotLane#EUW",
    regionLabel: "EUW",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 778,
    wins: 201,
    losses: 184,
    champs: ["Jhin", "Aphelios", "Ezreal"],
  },
  {
    riotId: "FlexStack#EUW",
    regionLabel: "EUW",
    queue: "Flex",
    tier: "MASTER",
    lp: 355,
    wins: 132,
    losses: 118,
    champs: ["Lux", "Brand", "Ziggs"],
  },
  {
    riotId: "LasCarry#LAS",
    regionLabel: "LAS",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1088,
    wins: 266,
    losses: 231,
    champs: ["Samira", "MissFortune", "Jinx"],
  },
  {
    riotId: "RoamKing#LAS",
    regionLabel: "LAS",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 690,
    wins: 188,
    losses: 169,
    champs: ["Thresh", "Leona", "Rell"],
  },
  {
    riotId: "Brasa#BR1",
    regionLabel: "BR",
    queue: "Solo/Duo",
    tier: "CHALLENGER",
    lp: 1210,
    wins: 298,
    losses: 255,
    champs: ["Yasuo", "Yone", "Fizz"],
  },
  {
    riotId: "SelvaBR#BR",
    regionLabel: "BR",
    queue: "Solo/Duo",
    tier: "GRANDMASTER",
    lp: 844,
    wins: 221,
    losses: 198,
    champs: ["Vi", "Diana", "Graves"],
  },
  {
    riotId: "FlexLAN#LAN",
    regionLabel: "LAN",
    queue: "Flex",
    tier: "GRANDMASTER",
    lp: 520,
    wins: 141,
    losses: 122,
    champs: ["Ashe", "Jinx", "Milio"],
  },
  {
    riotId: "FlexNA#NA",
    regionLabel: "NA",
    queue: "Flex",
    tier: "CHALLENGER",
    lp: 980,
    wins: 210,
    losses: 175,
    champs: ["Malzahar", "Galio", "Ahri"],
  },
  {
    riotId: "FlexKR#KR",
    regionLabel: "KR",
    queue: "Flex",
    tier: "MASTER",
    lp: 288,
    wins: 98,
    losses: 90,
    champs: ["Sett", "Darius", "Garen"],
  },
  {
    riotId: "MaestroLAN#LAN",
    regionLabel: "LAN",
    queue: "Solo/Duo",
    tier: "MASTER",
    lp: 244,
    wins: 120,
    losses: 112,
    champs: ["Poppy", "Camille", "Gwen"],
  },
  {
    riotId: "MaestroLAS#LAS",
    regionLabel: "LAS",
    queue: "Solo/Duo",
    tier: "MASTER",
    lp: 198,
    wins: 110,
    losses: 104,
    champs: ["Nami", "Lulu", "Soraka"],
  },
  {
    riotId: "MaestroBR#BR",
    regionLabel: "BR",
    queue: "Flex",
    tier: "MASTER",
    lp: 166,
    wins: 88,
    losses: 81,
    champs: ["Braum", "Karma", "Janna"],
  },
];

function toChamp(key: string): LeaderboardChamp {
  const champ = CHAMP_BY_KEY[key];
  return {
    championKey: key,
    championName: champ?.name ?? key,
    iconUrl: championIconUrl(key),
  };
}

function buildRows(): LeaderboardRow[] {
  const byGroup = new Map<string, Seed[]>();
  for (const seed of SEEDS) {
    const key = `${seed.regionLabel}|${seed.queue}`;
    const list = byGroup.get(key) ?? [];
    list.push(seed);
    byGroup.set(key, list);
  }

  const rows: LeaderboardRow[] = [];
  for (const [, group] of byGroup) {
    const sorted = [...group].sort((a, b) => {
      const tierRank = { CHALLENGER: 3, GRANDMASTER: 2, MASTER: 1 };
      const td = tierRank[b.tier] - tierRank[a.tier];
      if (td !== 0) return td;
      return b.lp - a.lp;
    });
    sorted.forEach((seed, index) => {
      rows.push({
        id: `${seed.regionLabel}-${seed.queue}-${seed.riotId}`,
        position: index + 1,
        riotId: seed.riotId,
        region: REGION_PLATFORM[seed.regionLabel],
        regionLabel: seed.regionLabel,
        queue: seed.queue,
        tier: seed.tier,
        leaguePoints: seed.lp,
        wins: seed.wins,
        losses: seed.losses,
        topChamps: seed.champs.map(toChamp),
      });
    });
  }
  return rows;
}

export const LEADERBOARD_ROWS: LeaderboardRow[] = buildRows();

export function tierFilterValue(
  filter: LeaderboardTierFilter,
): LeaderboardRow["tier"] | null {
  if (filter === "Todos") return null;
  if (filter === "Retador") return "CHALLENGER";
  if (filter === "Gran Maestro") return "GRANDMASTER";
  return "MASTER";
}

export function formatLeaderboardTier(tier: LeaderboardRow["tier"]): string {
  return challengeTierEs(tier);
}
