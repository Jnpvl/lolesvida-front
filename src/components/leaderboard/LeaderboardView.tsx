"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { EmptyNotice, ErrorNotice } from "@/components/ErrorNotice";
import { FilterGroup } from "@/components/FilterGroup";
import { WinLossBar } from "@/components/WinLossBar";
import { championPath } from "@/lib/champion-path";
import { challengeTierEs } from "@/lib/labels";
import {
  LEADERBOARD_QUEUES,
  LEADERBOARD_TIERS,
  type LeaderboardPayload,
  type LeaderboardQueue,
  type LeaderboardTierFilter,
} from "@/lib/leaderboard";
import { tierEmblemUrl } from "@/lib/ranks";
import { SEARCH_REGIONS } from "@/lib/regions";
import { buildSummonerPath } from "@/lib/summoner-url";
import { useApi } from "@/lib/use-api";

const QUEUE_OPTIONS = LEADERBOARD_QUEUES.map((queue) => ({
  value: queue,
  label: queue,
}));

export function LeaderboardView() {
  const [region, setRegion] = useState("la1");
  const [queue, setQueue] = useState<LeaderboardQueue>("Solo/Duo");
  const [tier, setTier] = useState<LeaderboardTierFilter>("ALL");
  const [query, setQuery] = useState("");
  const { data, error, loading, retry } = useApi<LeaderboardPayload>(
    "/api/leaderboard",
    { region, queue, tier },
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.rows ?? []).filter((row) =>
      row.riotId.toLowerCase().includes(q),
    );
  }, [data, query]);

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Clasificación
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Los 40 mejores por región, cola y rango
          </p>
        </div>

        <div className="mb-4 flex max-w-full flex-col gap-3">
          <FilterGroup
            label="Región"
            options={SEARCH_REGIONS}
            value={region}
            onChange={setRegion}
            showLabel
          />
          <FilterGroup
            label="Cola"
            options={QUEUE_OPTIONS}
            value={queue}
            onChange={setQueue}
            showLabel
          />
          <FilterGroup
            label="Rango"
            options={LEADERBOARD_TIERS}
            value={tier}
            onChange={setTier}
            showLabel
          />
          <input
            type="search"
            aria-label="Buscar Riot ID en la lista"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar Riot ID en la lista…"
            className="h-10 w-full max-w-md rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
          />
        </div>

        {loading && (
          <p
            role="status"
            className="py-10 text-center text-sm text-[var(--muted)]"
          >
            Cargando clasificación…
          </p>
        )}
        {error && <ErrorNotice error={error} onRetry={retry} />}
        {data?.partial && (
          <p role="status" className="mb-3 text-sm text-[var(--muted)]">
            Faltan jugadores porque Riot no entregó sus nombres. Vuelve en un
            par de minutos para verlos.
          </p>
        )}
        {data && rows.length === 0 && (
          <EmptyNotice>
            {data.rows.length === 0
              ? "Riot no reporta jugadores en esta clasificación."
              : "Nadie en la lista coincide con esa búsqueda."}
          </EmptyNotice>
        )}
        {rows.length > 0 && (
          <div className="max-w-full overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="px-2 py-2.5 font-medium sm:px-3">#</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">Invocador</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">Rango</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">V / D</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">
                    Más maestría
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const emblem = tierEmblemUrl(row.tier);
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg)]/70"
                    >
                      <td className="tabular px-2 py-2.5 font-medium text-[var(--muted)] sm:px-3">
                        {row.position}
                      </td>
                      <td className="px-2 py-2.5 sm:px-3">
                        <Link
                          href={buildSummonerPath(row.region, row.riotId)}
                          prefetch={false}
                          className="inline-flex min-h-10 items-center font-medium text-[var(--text)] hover:text-[var(--accent)]"
                        >
                          {row.riotId}
                        </Link>
                      </td>
                      <td className="px-2 py-2.5 sm:px-3">
                        <div className="flex items-center gap-2">
                          {emblem ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={emblem}
                              alt=""
                              width={22}
                              height={22}
                              className="h-[22px] w-[22px] shrink-0 object-contain"
                            />
                          ) : null}
                          <div className="min-w-0 leading-tight">
                            <p className="truncate font-medium text-[var(--text)]">
                              {challengeTierEs(row.tier)}
                            </p>
                            <p className="tabular text-[11px] text-[var(--muted)]">
                              {row.leaguePoints} LP
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2.5 sm:px-3">
                        <WinLossBar
                          wins={row.wins}
                          losses={row.losses}
                          size="sm"
                          className="min-w-[7.5rem]"
                        />
                      </td>
                      <td className="px-2 py-2.5 sm:px-3">
                        <div className="flex items-center gap-1">
                          {row.topChamps === null && (
                            <span className="text-[var(--muted)]">—</span>
                          )}
                          {row.topChamps?.map((champ) => (
                            <Link
                              key={champ.championKey}
                              href={championPath(champ.championKey)}
                              prefetch={false}
                              title={champ.championName}
                            >
                              <AssetIcon
                                src={champ.iconUrl}
                                alt={champ.championName}
                                size={26}
                              />
                            </Link>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
