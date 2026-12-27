import { isRiotId } from "./summoner-url";

export type FavoriteProfile = {
  riotId: string;
  region: string;
  at: number;
};

const KEY = "lolesvida.favorites";
const MAX = 12;

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeFavorites(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function sameProfile(
  a: { riotId: string; region: string },
  b: { riotId: string; region: string },
): boolean {
  return (
    a.riotId.trim().toLowerCase() === b.riotId.trim().toLowerCase() &&
    a.region.trim().toLowerCase() === b.region.trim().toLowerCase()
  );
}

export function loadFavorites(): FavoriteProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as FavoriteProfile[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => isRiotId(String(item?.riotId)) && item?.region)
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function isFavorite(riotId: string, region: string): boolean {
  return loadFavorites().some((item) => sameProfile(item, { riotId, region }));
}

function write(list: FavoriteProfile[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore quota */
  }
  emit();
}

export function toggleFavorite(
  riotId: string,
  region: string,
): { favorites: FavoriteProfile[]; saved: boolean } {
  const next = { riotId: riotId.trim(), region: region.trim().toLowerCase() };
  const current = loadFavorites();
  const exists = current.some((item) => sameProfile(item, next));
  const favorites = exists
    ? current.filter((item) => !sameProfile(item, next))
    : [{ ...next, at: Date.now() }, ...current].slice(0, MAX);
  write(favorites);
  return { favorites, saved: !exists };
}
