import { CHAMP_BY_KEY, CHAMPS } from "./game-catalog";

/** Normalize a URL slug or free-text name to a Data Dragon champion key. */
export function resolveChampionKey(slug: string): string | null {
  const raw = decodeURIComponent(slug).trim();
  if (!raw) return null;

  const direct = CHAMP_BY_KEY[raw];
  if (direct) return direct.key;

  const compact = raw.replace(/[\s'_.-]/g, "").toLowerCase();
  const byKey = CHAMPS.find(
    (champ) => champ.key.replace(/[\s'_.-]/g, "").toLowerCase() === compact,
  );
  if (byKey) return byKey.key;

  const byName = CHAMPS.find(
    (champ) => champ.name.replace(/[\s'_.-]/g, "").toLowerCase() === compact,
  );
  if (byName) return byName.key;

  // Live Riot profiles can deep-link any Data Dragon key (e.g. Aatrox, MonkeyKing).
  if (/^[A-Za-z][A-Za-z0-9]+$/.test(raw)) return raw;
  return null;
}

export function championPath(championKey: string): string {
  return `/champion/${encodeURIComponent(championKey)}`;
}
