import type { PlayerRole } from "./history-types";

export type CatalogChamp = {
  id: number;
  name: string;
  key: string;
  role: PlayerRole;
};

/** Champions, items, spells and profile icons that exist on Data Dragon 16.24.1. */
export const CHAMPS: CatalogChamp[] = [
  { id: 78, name: "Poppy", key: "Poppy", role: "Top" },
  { id: 875, name: "Sett", key: "Sett", role: "Top" },
  { id: 887, name: "Gwen", key: "Gwen", role: "Top" },
  { id: 86, name: "Garen", key: "Garen", role: "Top" },
  { id: 122, name: "Darius", key: "Darius", role: "Top" },
  { id: 164, name: "Camille", key: "Camille", role: "Top" },
  { id: 254, name: "Vi", key: "Vi", role: "Jungla" },
  { id: 234, name: "Viego", key: "Viego", role: "Jungla" },
  { id: 64, name: "Lee Sin", key: "LeeSin", role: "Jungla" },
  { id: 131, name: "Diana", key: "Diana", role: "Jungla" },
  { id: 104, name: "Graves", key: "Graves", role: "Jungla" },
  { id: 60, name: "Elise", key: "Elise", role: "Jungla" },
  { id: 105, name: "Fizz", key: "Fizz", role: "Mid" },
  { id: 90, name: "Malzahar", key: "Malzahar", role: "Mid" },
  { id: 163, name: "Taliyah", key: "Taliyah", role: "Mid" },
  { id: 3, name: "Galio", key: "Galio", role: "Mid" },
  { id: 103, name: "Ahri", key: "Ahri", role: "Mid" },
  { id: 61, name: "Orianna", key: "Orianna", role: "Mid" },
  { id: 134, name: "Syndra", key: "Syndra", role: "Mid" },
  { id: 112, name: "Viktor", key: "Viktor", role: "Mid" },
  { id: 268, name: "Azir", key: "Azir", role: "Mid" },
  { id: 517, name: "Sylas", key: "Sylas", role: "Mid" },
  { id: 157, name: "Yasuo", key: "Yasuo", role: "Mid" },
  { id: 777, name: "Yone", key: "Yone", role: "Mid" },
  { id: 99, name: "Lux", key: "Lux", role: "Mid" },
  { id: 115, name: "Ziggs", key: "Ziggs", role: "Mid" },
  { id: 63, name: "Brand", key: "Brand", role: "Mid" },
  { id: 45, name: "Veigar", key: "Veigar", role: "Mid" },
  { id: 147, name: "Seraphine", key: "Seraphine", role: "Mid" },
  { id: 22, name: "Ashe", key: "Ashe", role: "ADC" },
  { id: 222, name: "Jinx", key: "Jinx", role: "ADC" },
  { id: 221, name: "Zeri", key: "Zeri", role: "ADC" },
  { id: 145, name: "Kai'Sa", key: "Kaisa", role: "ADC" },
  { id: 202, name: "Jhin", key: "Jhin", role: "ADC" },
  { id: 51, name: "Caitlyn", key: "Caitlyn", role: "ADC" },
  { id: 81, name: "Ezreal", key: "Ezreal", role: "ADC" },
  { id: 523, name: "Aphelios", key: "Aphelios", role: "ADC" },
  { id: 360, name: "Samira", key: "Samira", role: "ADC" },
  { id: 21, name: "Miss Fortune", key: "MissFortune", role: "ADC" },
  { id: 412, name: "Thresh", key: "Thresh", role: "Soporte" },
  { id: 89, name: "Leona", key: "Leona", role: "Soporte" },
  { id: 117, name: "Lulu", key: "Lulu", role: "Soporte" },
  { id: 111, name: "Nautilus", key: "Nautilus", role: "Soporte" },
  { id: 43, name: "Karma", key: "Karma", role: "Soporte" },
  { id: 497, name: "Rakan", key: "Rakan", role: "Soporte" },
  { id: 902, name: "Milio", key: "Milio", role: "Soporte" },
  { id: 201, name: "Braum", key: "Braum", role: "Soporte" },
  { id: 526, name: "Rell", key: "Rell", role: "Soporte" },
  { id: 16, name: "Soraka", key: "Soraka", role: "Soporte" },
  { id: 40, name: "Janna", key: "Janna", role: "Soporte" },
  { id: 267, name: "Nami", key: "Nami", role: "Soporte" },
];

export const CHAMP_BY_KEY: Record<string, CatalogChamp> = Object.fromEntries(
  CHAMPS.map((champ) => [champ.key, champ]),
);

export const ROLES: PlayerRole[] = ["Top", "Jungla", "Mid", "ADC", "Soporte"];

export const ITEM_BUILDS: Record<PlayerRole, number[][]> = {
  Mid: [
    [3020, 3100, 3157, 4645, 3089, 3135],
    [3020, 6653, 3116, 3157, 3165, 3137],
    [3020, 6655, 4645, 3157, 3089, 3135],
    [3020, 6657, 3157, 3102, 3089, 3135],
  ],
  ADC: [
    [3006, 6672, 3046, 3031, 3036, 3026],
    [3006, 6676, 6673, 3031, 3036, 3072],
    [3006, 3087, 3094, 3031, 3033, 3026],
    [3006, 6672, 3046, 6676, 0, 0],
  ],
  Top: [
    [3047, 3078, 3053, 6333, 3065, 3026],
    [3111, 3084, 3068, 3075, 4401, 3143],
    [3047, 6631, 3071, 3074, 3156, 3026],
  ],
  Jungla: [
    [3111, 6692, 3071, 3053, 6333, 3156],
    [3020, 3118, 3157, 4645, 3089, 3135],
    [3006, 6672, 3091, 3046, 3036, 3026],
  ],
  Soporte: [
    [3117, 3190, 3107, 3222, 6617, 2065],
    [3158, 4005, 3109, 3116, 3165, 3102],
    [3009, 6620, 3504, 6616, 3107, 3222],
  ],
};

export const SPELLS: Record<PlayerRole, [string, string]> = {
  Mid: ["SummonerFlash", "SummonerDot"],
  ADC: ["SummonerFlash", "SummonerHeal"],
  Top: ["SummonerFlash", "SummonerTeleport"],
  Jungla: ["SummonerFlash", "SummonerSmite"],
  Soporte: ["SummonerFlash", "SummonerExhaust"],
};

export const ARAM_SPELLS: [string, string] = [
  "SummonerFlash",
  "SummonerSnowball",
];

/** Profile icon ids confirmed in Data Dragon 16.24.1. */
export const PROFILE_ICON_IDS: number[] = [
  29, 588, 659, 685, 902, 1235, 1340, 1450, 1470, 1626, 3152, 3379, 3542,
  3791, 4026, 4272, 4568, 4658, 4794, 4902, 5032, 5166, 5294, 5364, 5485,
  5556, 5672, 5891,
];

export const SUMMONER_SPELLS = [
  "SummonerFlash",
  "SummonerDot",
  "SummonerTeleport",
  "SummonerHeal",
  "SummonerExhaust",
  "SummonerBarrier",
  "SummonerSmite",
  "SummonerHaste",
  "SummonerSnowball",
];

export function itemIdsInCatalog(): number[] {
  const ids = new Set<number>();
  for (const builds of Object.values(ITEM_BUILDS)) {
    for (const build of builds) {
      for (const id of build) if (id > 0) ids.add(id);
    }
  }
  return [...ids];
}
