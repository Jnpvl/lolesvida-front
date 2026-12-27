/**
 * Data Dragon CDN helpers. This version only feeds icons and names; the public
 * patch name (e.g. 26.24) comes from Riot's official notes.
 */
export const DDRAGON_VERSION = "16.24.1";

export const DDRAGON_DATA = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/data/es_MX`;

const CDN = `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}`;

export function championIconUrl(championKey: string): string {
  return `${CDN}/img/champion/${championKey}.png`;
}

export function profileIconUrl(iconId: number): string {
  return `${CDN}/img/profileicon/${iconId}.png`;
}

export function itemIconUrl(itemId: number): string {
  return `${CDN}/img/item/${itemId}.png`;
}

export function spellIconUrl(spellKey: string): string {
  return `${CDN}/img/spell/${spellKey}.png`;
}

export function abilityIconUrl(group: "spell" | "passive", file: string): string {
  return `${CDN}/img/${group}/${file}`;
}

/** Perk / rune art lives outside the versioned champion CDN folder. */
export function runeIconUrl(perkPath: string): string {
  const clean = perkPath.replace(/^\/+/, "");
  return `https://ddragon.leagueoflegends.com/cdn/img/${clean}`;
}

const SPELL_NAMES: Record<string, string> = {
  SummonerBarrier: "Barrera",
  SummonerBoost: "Purificación",
  SummonerDot: "Ignición",
  SummonerExhaust: "Extenuación",
  SummonerFlash: "Destello",
  SummonerHaste: "Fantasma",
  SummonerHeal: "Curación",
  SummonerMana: "Claridad",
  SummonerSmite: "Castigo",
  SummonerSnowball: "Marca",
  SummonerTeleport: "Teleportación",
};

/** es-MX names, as published in Data Dragon. */
export function spellName(key: string): string {
  return SPELL_NAMES[key] ?? "";
}
