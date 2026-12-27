import { isRiotId } from "./summoner-url";

export type RecentSearch = {
  riotId: string;
  region: string;
  at: number;
};

/** New key on purpose: the old one was filled with profiles nobody searched. */
const KEY = "lolesvida.recentSearches";
const MAX = 8;
export const RECENT_VISIBLE = 5;

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeRecent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function loadRecentSearches(): RecentSearch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentSearch[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => isRiotId(String(r?.riotId)) && r?.region)
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function saveRecentSearch(riotId: string, region: string): RecentSearch[] {
  const next: RecentSearch = {
    riotId: riotId.trim(),
    region: region.trim().toLowerCase(),
    at: Date.now(),
  };
  const existing = loadRecentSearches().filter(
    (r) =>
      !(
        r.riotId.toLowerCase() === next.riotId.toLowerCase() &&
        r.region === next.region
      ),
  );
  const list = [next, ...existing].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore quota */
  }
  emit();
  return list;
}

export function clearRecentSearches() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  emit();
}
