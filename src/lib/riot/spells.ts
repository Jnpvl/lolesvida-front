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

/** Empty when the id is unknown, so the UI shows a blank slot. */
export function spellKeyFromId(id: number): string {
  return SPELL_KEY_BY_ID[id] ?? "";
}

export const TRINKET_IDS = new Set([3340, 3363, 3364]);
