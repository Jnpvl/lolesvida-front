export const SPELL_KEY_BY_ID: Record<number, string> = {
  1: "SummonerBoost",
  3: "SummonerExhaust",
  4: "SummonerFlash",
  6: "SummonerHaste",
  7: "SummonerHeal",
  11: "SummonerSmite",
  12: "SummonerTeleport",
  13: "SummonerMana",
  14: "SummonerDot",
  21: "SummonerBarrier",
  32: "SummonerSnowball",
};

export function spellKeyFromId(id: number): string {
  return SPELL_KEY_BY_ID[id] ?? "SummonerFlash";
}

export const BOOTS_IDS = new Set([
  1001, 2422, 3006, 3009, 3020, 3047, 3111, 3117, 3158,
]);

export const TRINKET_IDS = new Set([3340, 3363, 3364]);

export const STARTER_HINT_IDS = new Set([
  1054, 1055, 1056, 1082, 1083, 1101, 1102, 1103, 2003, 2031, 2033, 3865, 3850,
  3854, 3858, 3862, 3863, 3864,
]);
