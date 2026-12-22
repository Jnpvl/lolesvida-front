import type { ChampRow, DashboardResponse } from "./api";
import {
  championIconUrl,
  DDRAGON_VERSION,
  PATCH_DISPLAY,
  profileIconUrl,
} from "./ddragon";
import { PROFILE_ICON_IDS } from "./game-catalog";

export const DEFAULT_RIOT_ID = "lolesvida#0000";
export const DEFAULT_REGION = "la1";

export const DEMO_PROFILES: { riotId: string; region: string; blurb: string }[] =
  [
    { riotId: "lolesvida#0000", region: "la1", blurb: "lolesvida#0000 · LAN" },
    { riotId: "Faker#KR1", region: "kr", blurb: "Faker#KR1 · KR" },
    { riotId: "Caps#EUW", region: "euw1", blurb: "Caps#EUW · EUW" },
  ];

type ChampSeed = {
  championId: number;
  championName: string;
  championKey: string;
  games: number;
  wins: number;
  kda: number;
  csPerMin: number;
  primaryQueue: string;
  mapFocus: "Summoner's Rift" | "ARAM";
  queues: Record<string, number>;
  masteryPoints: number;
  masteryLevel: number;
  classification: "main" | "trap" | "opportunity" | "situational";
};

const LOLESVIDA_CHAMPS: ChampSeed[] = [
  {
    championId: 105,
    championName: "Fizz",
    championKey: "Fizz",
    games: 28,
    wins: 17,
    kda: 3.42,
    csPerMin: 6.8,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 22, Flex: 4, ARAM: 2 },
    masteryPoints: 186_400,
    masteryLevel: 7,
    classification: "main",
  },
  {
    championId: 22,
    championName: "Ashe",
    championKey: "Ashe",
    games: 21,
    wins: 12,
    kda: 3.1,
    csPerMin: 7.2,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 18, Flex: 3 },
    masteryPoints: 142_200,
    masteryLevel: 7,
    classification: "main",
  },
  {
    championId: 222,
    championName: "Jinx",
    championKey: "Jinx",
    games: 18,
    wins: 11,
    kda: 3.55,
    csPerMin: 7.6,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 14, ARAM: 4 },
    masteryPoints: 98_500,
    masteryLevel: 6,
    classification: "main",
  },
  {
    championId: 3,
    championName: "Galio",
    championKey: "Galio",
    games: 14,
    wins: 5,
    kda: 2.05,
    csPerMin: 5.9,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 12, Flex: 2 },
    masteryPoints: 64_800,
    masteryLevel: 5,
    classification: "trap",
  },
  {
    championId: 78,
    championName: "Poppy",
    championKey: "Poppy",
    games: 11,
    wins: 7,
    kda: 2.88,
    csPerMin: 5.4,
    primaryQueue: "Flex",
    mapFocus: "Summoner's Rift",
    queues: { Flex: 7, "Solo/Duo": 2, ARAM: 2 },
    masteryPoints: 51_200,
    masteryLevel: 5,
    classification: "opportunity",
  },
  {
    championId: 99,
    championName: "Lux",
    championKey: "Lux",
    games: 9,
    wins: 6,
    kda: 4.2,
    csPerMin: 4.1,
    primaryQueue: "ARAM",
    mapFocus: "ARAM",
    queues: { ARAM: 9 },
    masteryPoints: 38_000,
    masteryLevel: 4,
    classification: "opportunity",
  },
  {
    championId: 21,
    championName: "Miss Fortune",
    championKey: "MissFortune",
    games: 8,
    wins: 3,
    kda: 2.3,
    csPerMin: 6.1,
    primaryQueue: "ARAM",
    mapFocus: "ARAM",
    queues: { ARAM: 6, "Normal Blind": 2 },
    masteryPoints: 22_100,
    masteryLevel: 3,
    classification: "trap",
  },
  {
    championId: 90,
    championName: "Malzahar",
    championKey: "Malzahar",
    games: 7,
    wins: 4,
    kda: 3.05,
    csPerMin: 6.4,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 7 },
    masteryPoints: 19_400,
    masteryLevel: 3,
    classification: "opportunity",
  },
  {
    championId: 163,
    championName: "Taliyah",
    championKey: "Taliyah",
    games: 6,
    wins: 3,
    kda: 2.9,
    csPerMin: 6.9,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 5, Flex: 1 },
    masteryPoints: 15_800,
    masteryLevel: 3,
    classification: "situational",
  },
  {
    championId: 221,
    championName: "Zeri",
    championKey: "Zeri",
    games: 5,
    wins: 2,
    kda: 2.6,
    csPerMin: 7.1,
    primaryQueue: "Solo/Duo",
    mapFocus: "Summoner's Rift",
    queues: { "Solo/Duo": 5 },
    masteryPoints: 12_200,
    masteryLevel: 2,
    classification: "situational",
  },
];

function toRow(seed: ChampSeed): ChampRow {
  return {
    championId: seed.championId,
    championName: seed.championName,
    championKey: seed.championKey,
    iconUrl: championIconUrl(seed.championKey),
    games: seed.games,
    wins: seed.wins,
    winrate: Math.round((seed.wins / seed.games) * 1000) / 10,
    kda: seed.kda,
    csPerMin: seed.csPerMin,
    queues: seed.queues,
    primaryQueue: seed.primaryQueue,
    mapFocus: seed.mapFocus,
    masteryPoints: seed.masteryPoints,
    masteryLevel: seed.masteryLevel,
    classification: seed.classification,
  };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildGenericChamps(seed: number): ChampRow[] {
  const rng = mulberry32(seed);
  const pool: ChampSeed[] = [
    {
      championId: 103,
      championName: "Ahri",
      championKey: "Ahri",
      games: 20 + Math.floor(rng() * 10),
      wins: 0,
      kda: 3.1,
      csPerMin: 6.5,
      primaryQueue: "Solo/Duo",
      mapFocus: "Summoner's Rift",
      queues: { "Solo/Duo": 18, ARAM: 4 },
      masteryPoints: 120_000,
      masteryLevel: 7,
      classification: "main",
    },
    {
      championId: 157,
      championName: "Yasuo",
      championKey: "Yasuo",
      games: 16,
      wins: 0,
      kda: 2.1,
      csPerMin: 7.0,
      primaryQueue: "Solo/Duo",
      mapFocus: "Summoner's Rift",
      queues: { "Solo/Duo": 14, Flex: 2 },
      masteryPoints: 90_000,
      masteryLevel: 6,
      classification: "trap",
    },
    {
      championId: 145,
      championName: "Kai'Sa",
      championKey: "Kaisa",
      games: 12,
      wins: 0,
      kda: 3.4,
      csPerMin: 7.4,
      primaryQueue: "Solo/Duo",
      mapFocus: "Summoner's Rift",
      queues: { "Solo/Duo": 10, ARAM: 2 },
      masteryPoints: 70_000,
      masteryLevel: 5,
      classification: "opportunity",
    },
    {
      championId: 412,
      championName: "Thresh",
      championKey: "Thresh",
      games: 10,
      wins: 0,
      kda: 2.9,
      csPerMin: 1.2,
      primaryQueue: "Solo/Duo",
      mapFocus: "Summoner's Rift",
      queues: { "Solo/Duo": 8, Flex: 2 },
      masteryPoints: 55_000,
      masteryLevel: 5,
      classification: "main",
    },
    {
      championId: 61,
      championName: "Orianna",
      championKey: "Orianna",
      games: 9,
      wins: 0,
      kda: 3.8,
      csPerMin: 4.0,
      primaryQueue: "ARAM",
      mapFocus: "ARAM",
      queues: { ARAM: 9 },
      masteryPoints: 40_000,
      masteryLevel: 4,
      classification: "opportunity",
    },
  ];

  return pool.map((c) => {
    const wins = Math.max(1, Math.floor(c.games * (0.4 + rng() * 0.25)));
    return toRow({ ...c, wins, kda: Math.round((2.2 + rng() * 2) * 100) / 100 });
  });
}

function isDefaultProfile(riotId: string, region: string): boolean {
  return (
    riotId.trim().toLowerCase() === DEFAULT_RIOT_ID.toLowerCase() &&
    region.trim().toLowerCase() === DEFAULT_REGION
  );
}

export function buildMockDashboard(
  riotId: string,
  region: string,
): DashboardResponse {
  const cleaned = riotId.trim() || DEFAULT_RIOT_ID;
  const platform = region.trim().toLowerCase() || DEFAULT_REGION;
  const defaultProfile = isDefaultProfile(cleaned, platform);
  const rows = defaultProfile
    ? LOLESVIDA_CHAMPS.map(toRow)
    : buildGenericChamps(hash(`${cleaned}|${platform}`));

  const mains = rows.filter((r) => r.classification === "main");
  const traps = rows.filter((r) => r.classification === "trap");
  const situational = rows.filter(
    (r) =>
      r.classification === "opportunity" || r.classification === "situational",
  );
  const srGames = rows.reduce((n, r) => {
    const q = r.queues;
    return (
      n +
      (q["Solo/Duo"] ?? 0) +
      (q.Flex ?? 0) +
      (q["Normal Draft"] ?? 0) +
      (q["Normal Blind"] ?? 0)
    );
  }, 0);
  const aramGames = rows.reduce((n, r) => n + (r.queues.ARAM ?? 0), 0);
  const analyzedGames = rows.reduce((n, r) => n + r.games, 0);
  const overallWr =
    analyzedGames > 0
      ? Math.round(
          (rows.reduce((n, r) => n + r.wins, 0) / analyzedGames) * 1000,
        ) / 10
      : 0;

  const profileIconId = defaultProfile
    ? 4658
    : PROFILE_ICON_IDS[hash(`${cleaned}|${platform}`) % PROFILE_ICON_IDS.length];
  const summonerLevel = defaultProfile ? 53 : 30 + (hash(cleaned) % 120);

  return {
    meta: {
      riotId: cleaned,
      region: platform,
      puuid: `mock-puuid-${hash(`${cleaned}|${platform}`).toString(16)}`,
      usingMockData: true,
      dataSource: "mock",
      patchVersion: PATCH_DISPLAY,
      dataDragonVersion: DDRAGON_VERSION,
      matchCount: analyzedGames,
      lastSync: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      nextRefreshAt: new Date(Date.now() + 15_000).toISOString(),
      refreshCooldownSeconds: 15,
      refreshAvailable: true,
      profileIconId,
      profileIconUrl: profileIconUrl(profileIconId),
      summonerLevel,
      briefSummary: defaultProfile
        ? `${mains.length} mains · WR ${overallWr}% Grieta · Retos · Oro`
        : `${mains.length} mains · WR ${overallWr}% · demo`,
    },
    rank: [
      {
        queueType: "RANKED_SOLO_5x5",
        tier: defaultProfile ? "GOLD" : "SILVER",
        rank: defaultProfile ? "II" : "I",
        leaguePoints: defaultProfile ? 67 : 42,
        wins: defaultProfile ? 48 : 30,
        losses: defaultProfile ? 44 : 28,
      },
      {
        queueType: "RANKED_FLEX_SR",
        tier: "GOLD",
        rank: "IV",
        leaguePoints: 12,
        wins: 14,
        losses: 11,
      },
    ],
    pool: {
      summary: {
        analyzedGames,
        uniqueChampions: rows.length,
        srGames,
        aramGames,
      },
      mains,
      traps,
      situational,
      all: rows,
    },
    tilt: {
      sessionCount: 12,
      currentSessionLength: 2,
      winrateByGameInSession: [
        { gameInSession: "1", games: 24, wins: 14, winrate: 58.3 },
        { gameInSession: "2", games: 18, wins: 9, winrate: 50 },
        { gameInSession: "3", games: 11, wins: 4, winrate: 36.4 },
        { gameInSession: "4+", games: 7, wins: 2, winrate: 28.6 },
      ],
      performanceByHour: [
        { hour: 12, label: "12–14", games: 8, winrate: 62 },
        { hour: 16, label: "16–18", games: 14, winrate: 57 },
        { hour: 20, label: "20–22", games: 22, winrate: 48 },
        { hour: 22, label: "22–00", games: 16, winrate: 38 },
        { hour: 0, label: "00–02", games: 6, winrate: 33 },
      ],
      tilt: {
        score: defaultProfile ? 34 : 48,
        indicator: defaultProfile ? "warming" : "tilted",
        recentWinrate: defaultProfile ? 46 : 38,
        recentKda: defaultProfile ? 2.7 : 2.1,
      },
      stopRule:
        "Tu porcentaje de victorias cae a 36% en la 3ª partida seguida. Para después de 2 derrotas en menos de 45 min.",
    },
    challenges: {
      official: {
        title: "Retos · Oro",
        totalLevel: "GOLD",
        totalPoints: defaultProfile ? 5740 : 2100 + (hash(cleaned) % 800),
        totalMax: 8000,
        closestToNextTier: [
          {
            challengeId: 202200,
            level: "GOLD",
            value: 42,
            percentile: 71.2,
            note: "Cerca de Platino en rachas de victorias",
          },
          {
            challengeId: 101101,
            level: "SILVER",
            value: 18,
            percentile: 54.8,
            note: "Sube con más partidas de Grieta ganadas",
          },
        ],
      },
      app: [
        {
          slug: "win-streak-3",
          name: "Racha limpia",
          description: "Gana 3 partidas seguidas sin tilt (sesión <45 min).",
          progress: defaultProfile ? 2 : 1,
          target: 3,
          unit: "victorias",
          completed: false,
          percent: defaultProfile ? 67 : 33,
        },
        {
          slug: "main-focus",
          name: "Pool enfocado",
          description: "Juega ≥70% de tus partidas en tus 3 mains reales.",
          progress: defaultProfile ? 74 : 55,
          target: 70,
          unit: "%",
          completed: defaultProfile,
          percent: defaultProfile ? 100 : 79,
        },
        {
          slug: "stop-rule",
          name: "Regla de paro",
          description: "Respeta la regla de paro 5 sesiones seguidas.",
          progress: 3,
          target: 5,
          unit: "sesiones",
          completed: false,
          percent: 60,
        },
      ],
    },
    patchImpact: {
      patchVersion: PATCH_DISPLAY,
      dataDragonVersion: DDRAGON_VERSION,
      verdict: defaultProfile ? "mixed" : "helps",
      verdictText: defaultProfile
        ? "Fizz y Ashe reciben ajustes favorables; Galio se debilita. En balance, impacto mixto en tu pool."
        : "Varios de tus picks más jugados aparecen en buffs del catálogo 16.24.",
      netScore: defaultProfile ? 0.1 : 0.4,
      relevantChanges: [
        {
          championId: "Fizz",
          championName: "Fizz",
          changeType: "buff",
          summary: "E: más daño base en rangos bajos-medios.",
          detail: "Ayuda a tu main más jugado en Solo/Duo.",
        },
        {
          championId: "Ashe",
          championName: "Ashe",
          changeType: "buff",
          summary: "W: cooldown reducido ligeramente.",
          detail: null,
        },
        {
          championId: "Galio",
          championName: "Galio",
          changeType: "nerf",
          summary: "W: escudo menos efectivo vs burst.",
          detail: "Castiga tu pick trampa más frecuente.",
        },
        {
          championId: "Jinx",
          championName: "Jinx",
          changeType: "buff",
          summary: "Q: más AS en forma de cohete.",
          detail: null,
        },
      ],
      catalogSample: [
        {
          championId: "Ahri",
          championName: "Ahri",
          changeType: "buff",
          summary: "Q daño ajustado",
        },
        {
          championId: "Sett",
          championName: "Sett",
          changeType: "nerf",
          summary: "W daño reducido",
        },
        {
          championId: "Thresh",
          championName: "Thresh",
          changeType: "buff",
          summary: "E slow un poco mayor",
        },
      ],
    },
  };
}
