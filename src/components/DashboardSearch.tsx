"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  FavoriteProfile,
  loadFavorites,
  sameProfile,
  subscribeFavorites,
} from "@/lib/favorites";
import { DEMO_PROFILES } from "@/lib/mock-dashboard";
import { SEARCH_REGIONS } from "@/lib/regions";
import {
  clearRecentSearches,
  loadRecentSearches,
  RECENT_VISIBLE,
  RecentSearch,
  saveRecentSearch,
  subscribeRecent,
} from "@/lib/recent-searches";

type Props = {
  onSearch: (riotId: string, region: string) => void;
  loading?: boolean;
  compact?: boolean;
  initialRiotId?: string;
  initialRegion?: string;
  showDemos?: boolean;
  /** Favorites, recent visits and demo chips under the field. */
  showLibrary?: boolean;
  currentRiotId?: string;
  currentRegion?: string;
};

export function DashboardSearch({
  onSearch,
  loading,
  compact,
  initialRiotId = "",
  initialRegion = "la1",
  showDemos = false,
  showLibrary = false,
  currentRiotId,
  currentRegion,
}: Props) {
  const [riotId, setRiotId] = useState(initialRiotId);
  const [region, setRegion] = useState(initialRegion);
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [favorites, setFavorites] = useState<FavoriteProfile[]>([]);
  const [ready, setReady] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setRecent(loadRecentSearches());
      setFavorites(loadFavorites());
    };
    sync();
    setReady(true);
    const unsubRecent = subscribeRecent(sync);
    const unsubFavorites = subscribeFavorites(sync);
    return () => {
      unsubRecent();
      unsubFavorites();
    };
  }, []);

  useEffect(() => {
    if (initialRiotId) setRiotId(initialRiotId);
    if (initialRegion) setRegion(initialRegion);
  }, [initialRiotId, initialRegion]);

  function runSearch(nextId: string, nextRegion: string) {
    const id = nextId.trim();
    if (!id.includes("#") || id.indexOf("#") === 0 || id.endsWith("#")) {
      setHint("Usa el formato Nombre#TAG");
      return;
    }
    setHint(null);
    setRecent(saveRecentSearch(id, nextRegion));
    onSearch(id, nextRegion);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    runSearch(riotId, region);
  }

  const current =
    currentRiotId && currentRegion
      ? { riotId: currentRiotId, region: currentRegion }
      : null;
  const visibleRecent = recent
    .filter(
      (item) =>
        !favorites.some((fav) => sameProfile(fav, item)) &&
        !(current && sameProfile(current, item)),
    )
    .slice(0, RECENT_VISIBLE);
  const showShortcuts = showLibrary || showDemos;

  function chipClass(active: boolean) {
    return `inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-xs disabled:opacity-50 ${
      active
        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
    }`;
  }

  return (
    <div className={compact ? "w-full min-w-0" : "w-full min-w-0 space-y-3"}>
      <form
        onSubmit={submit}
        className="flex w-full flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          value={riotId}
          onChange={(e) => setRiotId(e.target.value)}
          placeholder="Nombre#TAG"
          autoComplete="off"
          spellCheck={false}
          aria-label="Riot ID"
          className="h-10 w-full shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2 sm:w-auto sm:min-w-0 sm:flex-1"
          required
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="Región"
          className="h-10 w-full shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--accent)] sm:w-24"
        >
          {SEARCH_REGIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="h-10 w-full shrink-0 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60 sm:w-auto"
        >
          {loading ? "…" : "Buscar"}
        </button>
      </form>
      {hint && <p className="text-xs text-[var(--bad)]">{hint}</p>}
      {showShortcuts && (
        <div className="mt-2 flex max-w-full flex-wrap items-center gap-1.5">
          {ready && favorites.length > 0 && (
            <>
              <span className="shrink-0 text-[11px] text-[var(--muted)]">Favoritos</span>
              {favorites.map((item) => {
                const active = current ? sameProfile(current, item) : false;
                return (
                  <button
                    key={`fav-${item.region}-${item.riotId}`}
                    type="button"
                    disabled={loading}
                    aria-current={active ? "true" : undefined}
                    onClick={() => {
                      setRiotId(item.riotId);
                      setRegion(item.region);
                      if (!active) runSearch(item.riotId, item.region);
                    }}
                    className={chipClass(active)}
                  >
                    <StarIcon />
                    {item.riotId}
                  </button>
                );
              })}
            </>
          )}
          {ready && visibleRecent.length > 0 && (
            <>
              <span className="shrink-0 pl-1 text-[11px] text-[var(--muted)]">
                Recientes
              </span>
              {visibleRecent.map((item) => (
                <button
                  key={`recent-${item.region}-${item.riotId}`}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setRiotId(item.riotId);
                    setRegion(item.region);
                    runSearch(item.riotId, item.region);
                  }}
                  className={chipClass(false)}
                >
                  {item.riotId}
                </button>
              ))}
              <button
                type="button"
                className="shrink-0 text-[11px] text-[var(--muted)] underline-offset-2 hover:underline"
                onClick={() => {
                  clearRecentSearches();
                  setRecent([]);
                }}
              >
                Limpiar
              </button>
            </>
          )}
          <span className="shrink-0 pl-1 text-[11px] text-[var(--muted)]">Demos</span>
          {DEMO_PROFILES.map((profile) => {
            const active = current
              ? sameProfile(current, profile)
              : false;
            return (
              <button
                key={`demo-${profile.region}-${profile.riotId}`}
                type="button"
                disabled={loading}
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  setRiotId(profile.riotId);
                  setRegion(profile.region);
                  if (!active) runSearch(profile.riotId, profile.region);
                }}
                className={chipClass(active)}
              >
                {profile.blurb}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="h-3 w-3 text-[var(--warn)]" fill="currentColor">
      <path d="M8 1.6l1.55 3.24 3.57.46-2.62 2.48.66 3.54L8 9.62l-3.16 1.7.66-3.54-2.62-2.48 3.57-.46L8 1.6z" />
    </svg>
  );
}
