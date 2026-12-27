"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  loadFavorites,
  sameProfile,
  subscribeFavorites,
  type FavoriteProfile,
} from "@/lib/favorites";
import { regionLabel, SEARCH_REGIONS } from "@/lib/regions";
import {
  clearRecentSearches,
  loadRecentSearches,
  RECENT_VISIBLE,
  subscribeRecent,
  type RecentSearch,
} from "@/lib/recent-searches";
import { buildSummonerPath, isRiotId } from "@/lib/summoner-url";

/** Home search. Favorites and recents are only links: nothing loads by itself. */
export function DashboardSearch() {
  const router = useRouter();
  const [riotId, setRiotId] = useState("");
  const [region, setRegion] = useState("la1");
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [favorites, setFavorites] = useState<FavoriteProfile[]>([]);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setRecent(loadRecentSearches());
      setFavorites(loadFavorites());
    };
    sync();
    const unsubRecent = subscribeRecent(sync);
    const unsubFavorites = subscribeFavorites(sync);
    return () => {
      unsubRecent();
      unsubFavorites();
    };
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isRiotId(riotId)) {
      setHint("Usa el formato Nombre#TAG");
      return;
    }
    setHint(null);
    router.push(buildSummonerPath(region, riotId));
  }

  const visibleRecent = recent
    .filter((item) => !favorites.some((fav) => sameProfile(fav, item)))
    .slice(0, RECENT_VISIBLE);

  return (
    <div className="w-full min-w-0 space-y-6">
      <form
        onSubmit={submit}
        role="search"
        aria-label="Buscar invocador"
        className="flex w-full flex-col gap-2 sm:flex-row sm:items-center"
      >
        <input
          value={riotId}
          onChange={(event) => {
            setRiotId(event.target.value);
            setHint(null);
          }}
          placeholder="Nombre#TAG"
          autoComplete="off"
          spellCheck={false}
          aria-label="Riot ID"
          aria-invalid={hint ? true : undefined}
          aria-describedby={hint ? "riot-id-hint" : undefined}
          className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2 sm:min-w-0 sm:flex-1"
          required
        />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          aria-label="Región"
          className="h-11 w-full shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--accent)] sm:w-24"
        >
          {SEARCH_REGIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-11 w-full shrink-0 rounded-md bg-[var(--accent-solid)] px-5 text-sm font-medium text-white transition hover:bg-[var(--accent-solid-hover)] sm:w-auto"
        >
          Buscar
        </button>
      </form>
      {hint && (
        <p id="riot-id-hint" role="alert" className="text-sm text-[var(--bad)]">
          {hint}
        </p>
      )}
      {favorites.length > 0 && (
        <ProfileLinks title="Favoritos" profiles={favorites} />
      )}
      {visibleRecent.length > 0 && (
        <ProfileLinks
          title="Recientes"
          profiles={visibleRecent}
          onClear={clearRecentSearches}
        />
      )}
    </div>
  );
}

function ProfileLinks({
  title,
  profiles,
  onClear,
}: {
  title: string;
  profiles: Array<{ riotId: string; region: string }>;
  onClear?: () => void;
}) {
  return (
    <section>
      <div className="flex min-h-10 items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          {title}
        </h2>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-10 px-2 text-xs text-[var(--muted)] underline-offset-2 hover:underline"
          >
            Limpiar
          </button>
        )}
      </div>
      <ul className="flex flex-wrap gap-2">
        {profiles.map((profile) => (
          <li key={`${profile.region}-${profile.riotId}`} className="max-w-full">
            <Link
              href={buildSummonerPath(profile.region, profile.riotId)}
              prefetch={false}
              className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)]"
            >
              <span className="truncate">{profile.riotId}</span>
              <span className="text-xs text-[var(--muted)]">
                {regionLabel(profile.region)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
