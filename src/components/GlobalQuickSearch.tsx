"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AssetIcon } from "@/components/AssetIcon";
import { championPath } from "@/lib/champion-path";
import { championIconUrl } from "@/lib/ddragon";
import { getJson } from "@/lib/api";
import { SEARCH_REGIONS } from "@/lib/regions";
import { buildSummonerPath, isRiotId } from "@/lib/summoner-url";

const MAX_CHAMP_SUGGESTIONS = 6;

type Champion = { key: string; name: string };

function plain(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[^\p{Letter}\p{Number}]/gu, "")
    .toLowerCase();
}

export function GlobalQuickSearch() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("la1");
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const [champions, setChampions] = useState<Champion[]>([]);
  const requested = useRef(false);

  function loadChampions() {
    if (requested.current) return;
    requested.current = true;
    getJson<{ champions: Champion[] }>("/api/champions")
      .then((payload) => setChampions(payload.champions))
      .catch(() => {
        // Riot ID search still works; the next focus tries again.
        requested.current = false;
      });
  }

  const champHits = useMemo(() => {
    const q = plain(query);
    if (!q || isRiotId(query)) return [];
    return champions
      .filter(
        (champ) => plain(champ.name).includes(q) || plain(champ.key).includes(q),
      )
      .sort(
        (a, b) =>
          Number(plain(b.name).startsWith(q)) -
          Number(plain(a.name).startsWith(q)),
      )
      .slice(0, MAX_CHAMP_SUGGESTIONS);
  }, [champions, query]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  function goSummoner(riotId: string, nextRegion: string) {
    const id = riotId.trim();
    if (!isRiotId(id)) {
      setHint("Usa Nombre#TAG o elige un campeón");
      return;
    }
    setHint(null);
    setOpen(false);
    router.push(buildSummonerPath(nextRegion, id));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    const exact = champHits.find((champ) => plain(champ.name) === plain(q));
    const champ = exact ?? (champHits.length === 1 ? champHits[0] : null);
    if (champ) {
      setOpen(false);
      router.push(championPath(champ.key));
      return;
    }
    goSummoner(q, region);
  }

  const showPanel = open && (champHits.length > 0 || Boolean(hint));

  return (
    <div ref={rootRef} className="relative w-full min-w-0">
      <form
        onSubmit={submit}
        className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center"
        role="search"
        aria-label="Búsqueda rápida"
      >
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHint(null);
            setOpen(true);
          }}
          onFocus={() => {
            setOpen(true);
            loadChampions();
          }}
          placeholder="Campeón o Nombre#TAG"
          autoComplete="off"
          spellCheck={false}
          aria-label="Buscar campeón o invocador"
          className="h-10 w-full min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none ring-[var(--accent)] placeholder:text-[var(--muted)] focus:ring-2 sm:flex-1"
        />
        <div className="flex w-full gap-2 sm:w-auto sm:shrink-0">
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            aria-label="Región del invocador"
            className="h-10 min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--accent)] sm:w-20 sm:flex-none"
          >
            {SEARCH_REGIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="h-10 shrink-0 rounded-md bg-[var(--accent-solid)] px-3 text-sm font-medium text-white transition hover:bg-[var(--accent-solid-hover)]"
          >
            Buscar
          </button>
        </div>
      </form>

      {showPanel && (
        <div
          className="absolute left-0 right-0 z-40 mt-1 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] shadow-sm"
        >
          {hint && (
            <p role="alert" className="border-b border-[var(--border)] px-3 py-2 text-xs text-[var(--bad)]">
              {hint}
            </p>
          )}
          {champHits.length > 0 && (
            <ul aria-label="Campeones" className="max-h-64 overflow-y-auto py-1">
              {champHits.map((champ) => (
                <li key={champ.key}>
                  <Link
                    href={championPath(champ.key)}
                    onClick={() => setOpen(false)}
                    className="flex items-center min-h-10 gap-2 px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--bg)]"
                  >
                    <AssetIcon src={championIconUrl(champ.key)} alt="" size={22} />
                    <span className="truncate">{champ.name}</span>
                    <span className="ml-auto text-[11px] text-[var(--muted)]">
                      Campeón
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
