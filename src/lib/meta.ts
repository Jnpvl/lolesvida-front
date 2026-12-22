import { championIconUrl } from "./ddragon";
import { CHAMP_BY_KEY, CHAMPS } from "./game-catalog";
import type { PlayerRole } from "./history-types";

export type MetaTier = "S+" | "S" | "A" | "B";
export type MetaQueue = "Solo/Duo" | "ARAM";
export type MetaRoleFilter = "Todos" | PlayerRole;

export type MetaRow = {
  championId: number;
  championName: string;
  championKey: string;
  iconUrl: string;
  role: PlayerRole;
  queue: MetaQueue;
  tier: MetaTier;
  winrate: number;
  pickrate: number;
  banrate: number;
  counters: Array<{
    championKey: string;
    championName: string;
    iconUrl: string;
  }>;
};

type MetaSeed = {
  key: string;
  role: PlayerRole;
  queue: MetaQueue;
  tier: MetaTier;
  winrate: number;
  pickrate: number;
  banrate: number;
  counters: string[];
};

/** Patch 16.24 scan table — ≥20 champs across 5 roles + lolesvida pool picks. */
const META_SEEDS: MetaSeed[] = [
  // Mid — includes Fizz, Galio, Malzahar, Taliyah
  {
    key: "Fizz",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 52.8,
    pickrate: 6.4,
    banrate: 11.2,
    counters: ["Malzahar", "Galio", "Lissandra"],
  },
  {
    key: "Malzahar",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "S+",
    winrate: 53.6,
    pickrate: 5.1,
    banrate: 14.8,
    counters: ["Yasuo", "Sylas", "Akali"],
  },
  {
    key: "Taliyah",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 51.4,
    pickrate: 3.2,
    banrate: 2.1,
    counters: ["Yasuo", "Fizz", "Zed"],
  },
  {
    key: "Galio",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "B",
    winrate: 48.2,
    pickrate: 2.8,
    banrate: 1.4,
    counters: ["Viktor", "Anivia", "Cassiopeia"],
  },
  {
    key: "Ahri",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 52.1,
    pickrate: 8.9,
    banrate: 6.3,
    counters: ["Galio", "Malzahar", "Kassadin"],
  },
  {
    key: "Orianna",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.9,
    pickrate: 4.7,
    banrate: 1.8,
    counters: ["Fizz", "Yasuo", "Zed"],
  },
  {
    key: "Syndra",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.6,
    pickrate: 4.1,
    banrate: 3.4,
    counters: ["Fizz", "Yasuo", "Zed"],
  },
  {
    key: "Viktor",
    role: "Mid",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.8,
    pickrate: 5.5,
    banrate: 7.2,
    counters: ["Zed", "Fizz", "Talon"],
  },
  // ADC — Ashe, Jinx, Zeri
  {
    key: "Ashe",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 52.4,
    pickrate: 9.2,
    banrate: 4.1,
    counters: ["Draven", "Nilah", "Samira"],
  },
  {
    key: "Jinx",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "S+",
    winrate: 53.1,
    pickrate: 12.4,
    banrate: 8.6,
    counters: ["Draven", "Lucian", "Nilah"],
  },
  {
    key: "Zeri",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.4,
    pickrate: 3.8,
    banrate: 5.9,
    counters: ["Ashe", "Caitlyn", "Jhin"],
  },
  {
    key: "Kaisa",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.7,
    pickrate: 14.1,
    banrate: 3.2,
    counters: ["Ashe", "Caitlyn", "Jhin"],
  },
  {
    key: "Ezreal",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.2,
    pickrate: 11.3,
    banrate: 2.4,
    counters: ["Draven", "Nilah", "Samira"],
  },
  {
    key: "Caitlyn",
    role: "ADC",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.8,
    pickrate: 7.6,
    banrate: 5.1,
    counters: ["Ezreal", "Nilah", "Samira"],
  },
  // Top — Poppy + others
  {
    key: "Poppy",
    role: "Top",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 51.2,
    pickrate: 2.6,
    banrate: 1.9,
    counters: ["Gwen", "Fiora", "Camille"],
  },
  {
    key: "Sett",
    role: "Top",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 52.0,
    pickrate: 6.8,
    banrate: 4.4,
    counters: ["Gwen", "Vayne", "Kayle"],
  },
  {
    key: "Garen",
    role: "Top",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 51.0,
    pickrate: 5.3,
    banrate: 2.2,
    counters: ["Camille", "Fiora", "Gwen"],
  },
  {
    key: "Darius",
    role: "Top",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.9,
    pickrate: 7.1,
    banrate: 12.5,
    counters: ["Quinn", "Gwen", "Vayne"],
  },
  {
    key: "Camille",
    role: "Top",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.7,
    pickrate: 4.9,
    banrate: 3.8,
    counters: ["Poppy", "Malphite", "Ornn"],
  },
  // Jungla
  {
    key: "Vi",
    role: "Jungla",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 51.3,
    pickrate: 5.8,
    banrate: 2.7,
    counters: ["Viego", "Kindred", "Graves"],
  },
  {
    key: "Viego",
    role: "Jungla",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.6,
    pickrate: 8.2,
    banrate: 6.1,
    counters: ["Graves", "Kindred", "Nidalee"],
  },
  {
    key: "LeeSin",
    role: "Jungla",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 49.8,
    pickrate: 9.4,
    banrate: 4.9,
    counters: ["Vi", "Zac", "Sejuani"],
  },
  {
    key: "Diana",
    role: "Jungla",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 52.2,
    pickrate: 6.1,
    banrate: 8.3,
    counters: ["Graves", "Kindred", "Nidalee"],
  },
  {
    key: "Graves",
    role: "Jungla",
    queue: "Solo/Duo",
    tier: "S+",
    winrate: 52.9,
    pickrate: 7.4,
    banrate: 9.1,
    counters: ["Rammus", "Zac", "Sejuani"],
  },
  // Soporte
  {
    key: "Thresh",
    role: "Soporte",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.1,
    pickrate: 10.2,
    banrate: 3.5,
    counters: ["Morgana", "Rell", "Leona"],
  },
  {
    key: "Leona",
    role: "Soporte",
    queue: "Solo/Duo",
    tier: "S+",
    winrate: 52.6,
    pickrate: 8.7,
    banrate: 7.8,
    counters: ["Janna", "Morgana", "Lulu"],
  },
  {
    key: "Lulu",
    role: "Soporte",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 50.9,
    pickrate: 6.4,
    banrate: 4.2,
    counters: ["Pyke", "Blitzcrank", "Nautilus"],
  },
  {
    key: "Nautilus",
    role: "Soporte",
    queue: "Solo/Duo",
    tier: "S",
    winrate: 51.5,
    pickrate: 9.1,
    banrate: 11.4,
    counters: ["Morgana", "Rell", "Braum"],
  },
  {
    key: "Milio",
    role: "Soporte",
    queue: "Solo/Duo",
    tier: "A",
    winrate: 51.0,
    pickrate: 4.3,
    banrate: 1.6,
    counters: ["Pyke", "Blitzcrank", "Nautilus"],
  },
  // ARAM highlights
  {
    key: "Lux",
    role: "Mid",
    queue: "ARAM",
    tier: "S+",
    winrate: 54.2,
    pickrate: 14.8,
    banrate: 18.1,
    counters: ["Zed", "Yasuo", "Garen"],
  },
  {
    key: "MissFortune",
    role: "ADC",
    queue: "ARAM",
    tier: "S",
    winrate: 53.4,
    pickrate: 12.6,
    banrate: 9.4,
    counters: ["Sivir", "Yasuo", "Zed"],
  },
  {
    key: "Jinx",
    role: "ADC",
    queue: "ARAM",
    tier: "S",
    winrate: 52.7,
    pickrate: 11.1,
    banrate: 6.2,
    counters: ["Sivir", "Ziggs", "Xerath"],
  },
  {
    key: "Brand",
    role: "Mid",
    queue: "ARAM",
    tier: "S+",
    winrate: 54.8,
    pickrate: 9.7,
    banrate: 16.3,
    counters: ["Zed", "Yasuo", "Garen"],
  },
  {
    key: "Seraphine",
    role: "Soporte",
    queue: "ARAM",
    tier: "A",
    winrate: 51.8,
    pickrate: 7.2,
    banrate: 5.5,
    counters: ["Thresh", "Leona", "Nautilus"],
  },
  {
    key: "Ziggs",
    role: "Mid",
    queue: "ARAM",
    tier: "S",
    winrate: 53.0,
    pickrate: 8.4,
    banrate: 7.1,
    counters: ["Yasuo", "Zed", "Garen"],
  },
];

function counterRefs(keys: string[]) {
  const refs = [];
  for (const key of keys) {
    const champ = CHAMP_BY_KEY[key];
    if (!champ) continue;
    refs.push({
      championKey: champ.key,
      championName: champ.name,
      iconUrl: championIconUrl(champ.key),
    });
    if (refs.length >= 3) break;
  }
  // Fallback: fill from catalog if a counter key isn't in our short list.
  if (refs.length < 2) {
    for (const champ of CHAMPS) {
      if (refs.some((r) => r.championKey === champ.key)) continue;
      refs.push({
        championKey: champ.key,
        championName: champ.name,
        iconUrl: championIconUrl(champ.key),
      });
      if (refs.length >= 3) break;
    }
  }
  return refs;
}

function toRow(seed: MetaSeed): MetaRow | null {
  const champ = CHAMP_BY_KEY[seed.key];
  if (!champ) return null;
  return {
    championId: champ.id,
    championName: champ.name,
    championKey: champ.key,
    iconUrl: championIconUrl(champ.key),
    role: seed.role,
    queue: seed.queue,
    tier: seed.tier,
    winrate: seed.winrate,
    pickrate: seed.pickrate,
    banrate: seed.banrate,
    counters: counterRefs(seed.counters),
  };
}

export const META_ROWS: MetaRow[] = META_SEEDS.map(toRow).filter(
  (row): row is MetaRow => row != null,
);

export const META_ROLES: MetaRoleFilter[] = [
  "Todos",
  "Top",
  "Jungla",
  "Mid",
  "ADC",
  "Soporte",
];

export const META_QUEUES: MetaQueue[] = ["Solo/Duo", "ARAM"];

export type MetaSortKey =
  | "tier"
  | "winrate"
  | "pickrate"
  | "banrate"
  | "name";

const TIER_RANK: Record<MetaTier, number> = {
  "S+": 4,
  S: 3,
  A: 2,
  B: 1,
};

export function tierSortValue(tier: MetaTier): number {
  return TIER_RANK[tier];
}

export function getMetaRow(
  championKey: string,
  queue: MetaQueue = "Solo/Duo",
): MetaRow | undefined {
  return (
    META_ROWS.find((row) => row.championKey === championKey && row.queue === queue) ??
    META_ROWS.find((row) => row.championKey === championKey)
  );
}
