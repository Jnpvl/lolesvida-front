/** Data Dragon CDN helpers — pin to the product patch. */
export const DDRAGON_VERSION = "16.24.1";
export const PATCH_DISPLAY = "16.24";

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

/** Perk / rune art lives outside the versioned champion CDN folder. */
export function runeIconUrl(perkPath: string): string {
  const clean = perkPath.replace(/^\/+/, "");
  return `https://ddragon.leagueoflegends.com/cdn/img/${clean}`;
}
