import {
  championIconUrl,
  itemIconUrl,
  runeIconUrl,
  spellIconUrl,
} from "./ddragon";
import {
  CHAMP_BY_KEY,
  CHAMPS,
  ITEM_BUILDS,
  SPELLS,
  type CatalogChamp,
} from "./game-catalog";
import type { PlayerRole } from "./history-types";
import { getMetaRow, type MetaQueue, type MetaTier } from "./meta";
import {
  buildMockDashboard,
  DEFAULT_REGION,
  DEFAULT_RIOT_ID,
} from "./mock-dashboard";
import type { ChampRow } from "./api";

export type SkillLetter = "Q" | "W" | "E" | "R";

export type RuneSlot = {
  name: string;
  iconUrl: string;
};

export type ChampionBuild = {
  starters: number[];
  boots: number;
  core: number[];
  situational: number[];
};

export type ChampionMatchup = {
  championKey: string;
  championName: string;
  iconUrl: string;
  advantage: number;
};

export type ChampionDetail = {
  championId: number;
  championName: string;
  championKey: string;
  iconUrl: string;
  role: PlayerRole;
  tier: MetaTier;
  winrate: number;
  pickrate: number;
  banrate: number;
  queue: MetaQueue;
  build: ChampionBuild;
  skillOrder: SkillLetter[];
  skillPriority: string;
  summoners: [string, string];
  summonerIcons: [string, string];
  primaryTree: string;
  secondaryTree: string;
  keystone: RuneSlot;
  primaryRunes: RuneSlot[];
  secondaryRunes: RuneSlot[];
  strongAgainst: ChampionMatchup[];
  weakAgainst: ChampionMatchup[];
};

export type PersonalChampStats = {
  games: number;
  wins: number;
  winrate: number;
  kda: number;
  classification: ChampRow["classification"];
  label: string;
};

const STARTERS_BY_ROLE: Record<PlayerRole, number[]> = {
  Mid: [1056, 2003, 2003],
  ADC: [1055, 2003, 2003],
  Top: [1054, 2003, 2003],
  Jungla: [1103, 2003],
  Soporte: [3865, 2003, 2003],
};

/** Verified Data Dragon perk art paths (cdn/img/…). */
const RUNES = {
  electrocute: {
    name: "Electrocutar",
    icon: "perk-images/Styles/Domination/Electrocute/Electrocute.png",
  },
  darkHarvest: {
    name: "Cosecha oscura",
    icon: "perk-images/Styles/Domination/DarkHarvest/DarkHarvest.png",
  },
  conqueror: {
    name: "Conquistador",
    icon: "perk-images/Styles/Precision/Conqueror/Conqueror.png",
  },
  lethalTempo: {
    name: "Compás letal",
    icon: "perk-images/Styles/Precision/LethalTempo/LethalTempoTemp.png",
  },
  fleet: {
    name: "Compás alado",
    icon: "perk-images/Styles/Precision/FleetFootwork/FleetFootwork.png",
  },
  grasp: {
    name: "Garra del inmortal",
    icon: "perk-images/Styles/Resolve/GraspOfTheUndying/GraspOfTheUndying.png",
  },
  aftershock: {
    name: "Réplica",
    icon: "perk-images/Styles/Resolve/VeteranAftershock/VeteranAftershock.png",
  },
  aery: {
    name: "Invocar a Aery",
    icon: "perk-images/Styles/Sorcery/SummonAery/SummonAery.png",
  },
  comet: {
    name: "Cometa arcano",
    icon: "perk-images/Styles/Sorcery/ArcaneComet/ArcaneComet.png",
  },
  phaseRush: {
    name: "Ímpetu acumulativo",
    icon: "perk-images/Styles/Sorcery/PhaseRush/PhaseRush.png",
  },
  firstStrike: {
    name: "Primer golpe",
    icon: "perk-images/Styles/Inspiration/FirstStrike/FirstStrike.png",
  },
  tasteOfBlood: {
    name: "Sabor a sangre",
    icon: "perk-images/Styles/Domination/TasteOfBlood/GreenTerror_TasteOfBlood.png",
  },
  suddenImpact: {
    name: "Impacto repentino",
    icon: "perk-images/Styles/Domination/SuddenImpact/SuddenImpact.png",
  },
  eyeball: {
    name: "Colección de globos oculares",
    icon: "perk-images/Styles/Domination/EyeballCollection/EyeballCollection.png",
  },
  treasureHunter: {
    name: "Cazatesoros",
    icon: "perk-images/Styles/Domination/TreasureHunter/TreasureHunter.png",
  },
  ultimateHunter: {
    name: "Cazador definitivo",
    icon: "perk-images/Styles/Domination/UltimateHunter/UltimateHunter.png",
  },
  triumph: {
    name: "Triunfo",
    icon: "perk-images/Styles/Precision/Triumph.png",
  },
  presence: {
    name: "Presencia mental",
    icon: "perk-images/Styles/Precision/PresenceOfMind/PresenceOfMind.png",
  },
  legendAlacrity: {
    name: "Leyenda: Presteza",
    icon: "perk-images/Styles/Precision/LegendAlacrity/LegendAlacrity.png",
  },
  coup: {
    name: "Golpe de gracia",
    icon: "perk-images/Styles/Precision/CoupDeGrace/CoupDeGrace.png",
  },
  cutDown: {
    name: "Derribado",
    icon: "perk-images/Styles/Precision/CutDown/CutDown.png",
  },
  manaflow: {
    name: "Banda de maná",
    icon: "perk-images/Styles/Sorcery/ManaflowBand/ManaflowBand.png",
  },
  transcendence: {
    name: "Trascendencia",
    icon: "perk-images/Styles/Sorcery/Transcendence/Transcendence.png",
  },
  scorch: {
    name: "Abrazar",
    icon: "perk-images/Styles/Sorcery/Scorch/Scorch.png",
  },
  gathering: {
    name: "Tormenta amenazante",
    icon: "perk-images/Styles/Sorcery/GatheringStorm/GatheringStorm.png",
  },
  bonePlating: {
    name: "Revestimiento de huesos",
    icon: "perk-images/Styles/Resolve/BonePlating/BonePlating.png",
  },
  secondWind: {
    name: "Segundo aliento",
    icon: "perk-images/Styles/Resolve/SecondWind/SecondWind.png",
  },
  overgrowth: {
    name: "Sobrecrecimiento",
    icon: "perk-images/Styles/Resolve/Overgrowth/Overgrowth.png",
  },
  fontOfLife: {
    name: "Fuente de vida",
    icon: "perk-images/Styles/Resolve/FontOfLife/FontOfLife.png",
  },
  biscuits: {
    name: "Entrega de galletas",
    icon: "perk-images/Styles/Inspiration/BiscuitDelivery/BiscuitDelivery.png",
  },
  cosmicInsight: {
    name: "Perspicacia cósmica",
    icon: "perk-images/Styles/Inspiration/CosmicInsight/CosmicInsight.png",
  },
  magicalFootwear: {
    name: "Calzado mágico",
    icon: "perk-images/Styles/Inspiration/MagicalFootwear/MagicalFootwear.png",
  },
} as const;

type RuneKey = keyof typeof RUNES;

function slot(key: RuneKey): RuneSlot {
  const rune = RUNES[key];
  return { name: rune.name, iconUrl: runeIconUrl(rune.icon) };
}

type DetailOverride = {
  skillPriority?: string;
  skillOrder?: SkillLetter[];
  starters?: number[];
  boots?: number;
  core?: number[];
  situational?: number[];
  summoners?: [string, string];
  primaryTree?: string;
  secondaryTree?: string;
  keystone?: RuneKey;
  primaryRunes?: RuneKey[];
  secondaryRunes?: RuneKey[];
  strong?: Array<{ key: string; advantage: number }>;
  weak?: Array<{ key: string; advantage: number }>;
};

const OVERRIDES: Record<string, DetailOverride> = {
  Fizz: {
    skillPriority: "Q > W > E",
    skillOrder: compactOrder("Q", "W", "E"),
    starters: [1056, 2003, 2003],
    boots: 3020,
    core: [6653, 3157, 3089],
    situational: [3135, 4645, 3102],
    summoners: ["SummonerFlash", "SummonerDot"],
    primaryTree: "Dominación",
    secondaryTree: "Brujería",
    keystone: "electrocute",
    primaryRunes: ["suddenImpact", "eyeball", "treasureHunter"],
    secondaryRunes: ["transcendence", "scorch"],
    strong: [
      { key: "Yasuo", advantage: 8.4 },
      { key: "Ahri", advantage: 6.1 },
      { key: "Orianna", advantage: 5.2 },
    ],
    weak: [
      { key: "Malzahar", advantage: -9.1 },
      { key: "Galio", advantage: -6.4 },
      { key: "Syndra", advantage: -4.8 },
    ],
  },
  Ashe: {
    skillPriority: "W > Q > E",
    skillOrder: compactOrder("W", "Q", "E"),
    starters: [1055, 2003, 2003],
    boots: 3006,
    core: [6672, 3046, 3031],
    situational: [3036, 3072, 3026],
    summoners: ["SummonerFlash", "SummonerHeal"],
    primaryTree: "Precisión",
    secondaryTree: "Inspiración",
    keystone: "lethalTempo",
    primaryRunes: ["presence", "legendAlacrity", "cutDown"],
    secondaryRunes: ["biscuits", "cosmicInsight"],
    strong: [
      { key: "Jinx", advantage: 4.2 },
      { key: "Ezreal", advantage: 3.8 },
      { key: "Zeri", advantage: 5.1 },
    ],
    weak: [
      { key: "Samira", advantage: -6.7 },
      { key: "Caitlyn", advantage: -3.4 },
      { key: "MissFortune", advantage: -2.9 },
    ],
  },
  Jinx: {
    skillPriority: "Q > W > E",
    skillOrder: compactOrder("Q", "W", "E"),
    starters: [1055, 2003, 2003],
    boots: 3006,
    core: [6672, 3087, 3031],
    situational: [3036, 3072, 3026],
    summoners: ["SummonerFlash", "SummonerHeal"],
    primaryTree: "Precisión",
    secondaryTree: "Brujería",
    keystone: "lethalTempo",
    primaryRunes: ["triumph", "legendAlacrity", "coup"],
    secondaryRunes: ["manaflow", "gathering"],
    strong: [
      { key: "Ashe", advantage: 3.1 },
      { key: "Ezreal", advantage: 4.6 },
      { key: "Kaisa", advantage: 2.4 },
    ],
    weak: [
      { key: "Samira", advantage: -5.8 },
      { key: "Caitlyn", advantage: -4.1 },
      { key: "Zeri", advantage: -2.2 },
    ],
  },
  Galio: {
    skillPriority: "Q > W > E",
    skillOrder: compactOrder("Q", "W", "E"),
    starters: [1054, 2003, 2003],
    boots: 3020,
    core: [6657, 3157, 3102],
    situational: [3089, 3135, 4645],
    summoners: ["SummonerFlash", "SummonerTeleport"],
    primaryTree: "Valor",
    secondaryTree: "Brujería",
    keystone: "aftershock",
    primaryRunes: ["bonePlating", "secondWind", "overgrowth"],
    secondaryRunes: ["manaflow", "transcendence"],
  },
  Poppy: {
    skillPriority: "Q > E > W",
    skillOrder: compactOrder("Q", "E", "W"),
    starters: [1054, 2003, 2003],
    boots: 3047,
    core: [3068, 3075, 4401],
    situational: [3143, 3065, 3026],
    summoners: ["SummonerFlash", "SummonerTeleport"],
    primaryTree: "Valor",
    secondaryTree: "Inspiración",
    keystone: "grasp",
    primaryRunes: ["bonePlating", "secondWind", "overgrowth"],
    secondaryRunes: ["magicalFootwear", "biscuits"],
  },
  Malzahar: {
    skillPriority: "E > Q > W",
    skillOrder: compactOrder("E", "Q", "W"),
    starters: [1056, 2003, 2003],
    boots: 3020,
    core: [6653, 3116, 3157],
    situational: [3089, 3135, 3165],
    summoners: ["SummonerFlash", "SummonerTeleport"],
    primaryTree: "Brujería",
    secondaryTree: "Inspiración",
    keystone: "comet",
    primaryRunes: ["manaflow", "transcendence", "scorch"],
    secondaryRunes: ["biscuits", "cosmicInsight"],
  },
  Taliyah: {
    skillPriority: "Q > E > W",
    skillOrder: compactOrder("Q", "E", "W"),
    starters: [1056, 2003, 2003],
    boots: 3020,
    core: [6655, 4645, 3089],
    situational: [3157, 3135, 3102],
    summoners: ["SummonerFlash", "SummonerTeleport"],
    primaryTree: "Brujería",
    secondaryTree: "Dominación",
    keystone: "phaseRush",
    primaryRunes: ["manaflow", "transcendence", "scorch"],
    secondaryRunes: ["tasteOfBlood", "treasureHunter"],
  },
  Zeri: {
    skillPriority: "Q > E > W",
    skillOrder: compactOrder("Q", "E", "W"),
    starters: [1055, 2003, 2003],
    boots: 3006,
    core: [3087, 3094, 3031],
    situational: [3036, 3072, 3026],
    summoners: ["SummonerFlash", "SummonerHeal"],
    primaryTree: "Precisión",
    secondaryTree: "Inspiración",
    keystone: "lethalTempo",
    primaryRunes: ["triumph", "legendAlacrity", "coup"],
    secondaryRunes: ["biscuits", "cosmicInsight"],
  },
};

/** Classic max order for levels 1–18 with R at 6/11/16. */
function compactOrder(
  first: SkillLetter,
  second: SkillLetter,
  third: SkillLetter,
): SkillLetter[] {
  const order: SkillLetter[] = [];
  const counts: Record<"Q" | "W" | "E", number> = { Q: 0, W: 0, E: 0 };
  const maxOf = (letter: "Q" | "W" | "E") => counts[letter] < 5;

  for (let level = 1; level <= 18; level++) {
    if (level === 6 || level === 11 || level === 16) {
      order.push("R");
      continue;
    }
    if (level === 1) {
      order.push(first);
      counts[first as "Q" | "W" | "E"] += 1;
      continue;
    }
    if (level === 2) {
      order.push(second);
      counts[second as "Q" | "W" | "E"] += 1;
      continue;
    }
    if (level === 3) {
      order.push(third);
      counts[third as "Q" | "W" | "E"] += 1;
      continue;
    }
    if (maxOf(first as "Q" | "W" | "E")) {
      order.push(first);
      counts[first as "Q" | "W" | "E"] += 1;
    } else if (maxOf(second as "Q" | "W" | "E")) {
      order.push(second);
      counts[second as "Q" | "W" | "E"] += 1;
    } else {
      order.push(third);
      counts[third as "Q" | "W" | "E"] += 1;
    }
  }
  return order;
}

function defaultRunes(role: PlayerRole): {
  primaryTree: string;
  secondaryTree: string;
  keystone: RuneKey;
  primaryRunes: RuneKey[];
  secondaryRunes: RuneKey[];
} {
  if (role === "ADC") {
    return {
      primaryTree: "Precisión",
      secondaryTree: "Inspiración",
      keystone: "lethalTempo",
      primaryRunes: ["triumph", "legendAlacrity", "coup"],
      secondaryRunes: ["biscuits", "cosmicInsight"],
    };
  }
  if (role === "Jungla") {
    return {
      primaryTree: "Precisión",
      secondaryTree: "Inspiración",
      keystone: "conqueror",
      primaryRunes: ["triumph", "legendAlacrity", "coup"],
      secondaryRunes: ["magicalFootwear", "cosmicInsight"],
    };
  }
  if (role === "Top") {
    return {
      primaryTree: "Valor",
      secondaryTree: "Inspiración",
      keystone: "grasp",
      primaryRunes: ["bonePlating", "secondWind", "overgrowth"],
      secondaryRunes: ["biscuits", "cosmicInsight"],
    };
  }
  if (role === "Soporte") {
    return {
      primaryTree: "Valor",
      secondaryTree: "Inspiración",
      keystone: "aftershock",
      primaryRunes: ["fontOfLife", "bonePlating", "overgrowth"],
      secondaryRunes: ["biscuits", "cosmicInsight"],
    };
  }
  return {
    primaryTree: "Dominación",
    secondaryTree: "Brujería",
    keystone: "electrocute",
    primaryRunes: ["tasteOfBlood", "eyeball", "ultimateHunter"],
    secondaryRunes: ["manaflow", "scorch"],
  };
}

function matchupsFrom(
  list: Array<{ key: string; advantage: number }> | undefined,
  fallbackKeys: string[],
  sign: 1 | -1,
): ChampionMatchup[] {
  const source =
    list?.filter((entry) => CHAMP_BY_KEY[entry.key]) ??
    fallbackKeys
      .filter((key) => CHAMP_BY_KEY[key])
      .slice(0, 3)
      .map((key, index) => ({
        key,
        advantage: sign * (6.5 - index * 1.4),
      }));

  return source.slice(0, 3).map((entry) => {
    const champ = CHAMP_BY_KEY[entry.key]!;
    return {
      championKey: champ.key,
      championName: champ.name,
      iconUrl: championIconUrl(champ.key),
      advantage: Math.round(entry.advantage * 10) / 10,
    };
  });
}

function roleBuild(champ: CatalogChamp, override?: DetailOverride): ChampionBuild {
  const catalog = ITEM_BUILDS[champ.role][0] ?? [3020, 3100, 3157, 3089, 3135, 3026];
  const boots = override?.boots ?? catalog[0] ?? 3020;
  const core = override?.core ?? catalog.slice(1, 4);
  const situational =
    override?.situational ??
    catalog.slice(4).filter((id) => id > 0).slice(0, 3);
  return {
    starters: override?.starters ?? STARTERS_BY_ROLE[champ.role],
    boots,
    core: core.filter((id) => id > 0).slice(0, 3),
    situational: situational.filter((id) => id > 0).slice(0, 3),
  };
}

export function getChampionDetail(championKey: string): ChampionDetail | null {
  const champ =
    CHAMP_BY_KEY[championKey] ??
    ({
      id: 0,
      name: championKey,
      key: championKey,
      role: "Mid",
    } satisfies CatalogChamp);

  const meta = getMetaRow(champ.key);
  const override = OVERRIDES[champ.key];
  const runes = {
    ...defaultRunes(champ.role),
    ...(override
      ? {
          primaryTree: override.primaryTree ?? defaultRunes(champ.role).primaryTree,
          secondaryTree:
            override.secondaryTree ?? defaultRunes(champ.role).secondaryTree,
          keystone: override.keystone ?? defaultRunes(champ.role).keystone,
          primaryRunes:
            override.primaryRunes ?? defaultRunes(champ.role).primaryRunes,
          secondaryRunes:
            override.secondaryRunes ?? defaultRunes(champ.role).secondaryRunes,
        }
      : {}),
  };

  const peers = CHAMPS.filter(
    (row) => row.role === champ.role && row.key !== champ.key,
  );
  const strongKeys = peers.slice(0, 3).map((row) => row.key);
  const weakKeys = peers.slice(3, 6).map((row) => row.key);

  const summoners =
    override?.summoners ?? SPELLS[champ.role] ?? (["SummonerFlash", "SummonerDot"] as [
      string,
      string,
    ]);

  const skillPriority = override?.skillPriority ?? "Q > W > E";
  const [first, second, third] = skillPriority
    .replace(/\s+/g, "")
    .split(">")
    .filter(Boolean) as SkillLetter[];

  return {
    championId: champ.id,
    championName: champ.name,
    championKey: champ.key,
    iconUrl: championIconUrl(champ.key),
    role: champ.role,
    tier: meta?.tier ?? "A",
    winrate: meta?.winrate ?? 50,
    pickrate: meta?.pickrate ?? 3,
    banrate: meta?.banrate ?? 2,
    queue: meta?.queue ?? "Solo/Duo",
    build: roleBuild(champ, override),
    skillOrder:
      override?.skillOrder ??
      compactOrder(first ?? "Q", second ?? "W", third ?? "E"),
    skillPriority,
    summoners,
    summonerIcons: [spellIconUrl(summoners[0]), spellIconUrl(summoners[1])],
    primaryTree: runes.primaryTree,
    secondaryTree: runes.secondaryTree,
    keystone: slot(runes.keystone),
    primaryRunes: runes.primaryRunes.map(slot),
    secondaryRunes: runes.secondaryRunes.map(slot),
    strongAgainst: matchupsFrom(override?.strong, strongKeys, 1),
    weakAgainst: matchupsFrom(override?.weak, weakKeys, -1),
  };
}

const CLASS_LABEL: Record<ChampRow["classification"], string> = {
  main: "Main real",
  trap: "Pick trampa",
  opportunity: "Oportunidad",
  situational: "Situacional",
};

/** Personal block when the active demo profile has games on this champion. */
export function getPersonalChampStats(
  championKey: string,
  riotId = DEFAULT_RIOT_ID,
  region = DEFAULT_REGION,
): PersonalChampStats | null {
  const dash = buildMockDashboard(riotId, region);
  const row = dash.pool.all.find((champ) => champ.championKey === championKey);
  if (!row || row.games <= 0) return null;
  return {
    games: row.games,
    wins: row.wins,
    winrate: row.winrate,
    kda: row.kda,
    classification: row.classification,
    label: CLASS_LABEL[row.classification],
  };
}

export function itemUrls(ids: number[]): string[] {
  return ids.filter((id) => id > 0).map((id) => itemIconUrl(id));
}
