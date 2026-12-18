"use client";

import { FormEvent, useEffect, useState } from "react";
import { SEARCH_REGIONS } from "@/lib/regions";
import {
  clearRecentSearches,
  loadRecentSearches,
  RecentSearch,
  saveRecentSearch,
} from "@/lib/recent-searches";
import { DEMO_PROFILES } from "@/lib/mock-dashboard";

type Props = {
  onSearch: (riotId: string, region: string) => void;
  loading?: boolean;
  compact?: boolean;
  initialRiotId?: string;
  initialRegion?: string;
  showDemos?: boolean;
};

export function DashboardSearch({
  onSearch,
  loading,
  compact,
  initialRiotId = "",
  initialRegion = "la1",
  showDemos = false,
}: Props) {
  const [riotId, setRiotId] = useState(initialRiotId);
  const [region, setRegion] = useState(initialRegion);
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    setRecent(loadRecentSearches());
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

  return (
    <div className={compact ? "w-full" : "space-y-3"}>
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
          className="h-10 min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2"
          required
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="Región"
          className="h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--accent)] sm:w-24"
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
          className="h-10 shrink-0 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "…" : "Buscar"}
        </button>
      </form>
      {hint && <p className="text-xs text-[var(--bad)]">{hint}</p>}
      {showDemos && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--muted)]">Demos</span>
          {DEMO_PROFILES.map((p) => (
            <button
              key={`${p.riotId}-${p.region}`}
              type="button"
              disabled={loading}
              onClick={() => {
                setRiotId(p.riotId);
                setRegion(p.region);
                runSearch(p.riotId, p.region);
              }}
              className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
            >
              {p.blurb}
            </button>
          ))}
        </div>
      )}
      {!compact && recent.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--muted)]">Recientes</span>
          {recent.slice(0, 5).map((item) => (
            <button
              key={`${item.riotId}-${item.region}`}
              type="button"
              disabled={loading}
              onClick={() => {
                setRiotId(item.riotId);
                setRegion(item.region);
                runSearch(item.riotId, item.region);
              }}
              className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
            >
              {item.riotId}
            </button>
          ))}
          <button
            type="button"
            className="text-xs text-[var(--muted)] underline-offset-2 hover:underline"
            onClick={() => {
              clearRecentSearches();
              setRecent([]);
            }}
          >
            Limpiar
          </button>
        </div>
      )}
    </div>
  );
}
