"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { WinLossBar } from "@/components/WinLossBar";
import { championPath } from "@/lib/champion-path";
import {
  formatLeaderboardTier,
  LEADERBOARD_QUEUES,
  LEADERBOARD_REGIONS,
  LEADERBOARD_ROWS,
  LEADERBOARD_TIERS,
  tierFilterValue,
  type LeaderboardQueue,
  type LeaderboardRegion,
  type LeaderboardRow,
  type LeaderboardTierFilter,
} from "@/lib/leaderboard";
import { tierEmblemUrl } from "@/lib/ranks";
import { buildSummonerPath } from "@/lib/summoner-url";

function filterButtonClass(active: boolean) {
  return `rounded px-2.5 py-1.5 text-xs transition sm:px-3 sm:text-sm ${
    active
      ? "bg-[var(--accent)] text-white"
      : "text-[var(--muted)] hover:text-[var(--text)]"
  }`;
}

export function LeaderboardView() {
  const [region, setRegion] = useState<LeaderboardRegion>("LAN");
  const [queue, setQueue] = useState<LeaderboardQueue>("Solo/Duo");
  const [tier, setTier] = useState<LeaderboardTierFilter>("Todos");
  const [query, setQuery] = useState("");
  const [sourceRows, setSourceRows] = useState<LeaderboardRow[]>(LEADERBOARD_ROWS);
  const [usingMockData, setUsingMockData] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({ region, queue });
    fetch(`/api/leaderboard?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("leaderboard");
        return (await res.json()) as {
          rows: LeaderboardRow[];
          usingMockData: boolean;
        };
      })
      .then((payload) => {
        if (cancelled) return;
        setSourceRows(payload.rows);
        setUsingMockData(payload.usingMockData);
      })
      .catch(() => {
        if (cancelled) return;
        setSourceRows(
          LEADERBOARD_ROWS.filter(
            (row) => row.regionLabel === region && row.queue === queue,
          ),
        );
        setUsingMockData(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, queue]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tierValue = tierFilterValue(tier);
    return sourceRows.filter((row) => {
      if (row.regionLabel !== region) return false;
      if (row.queue !== queue) return false;
      if (tierValue && row.tier !== tierValue) return false;
      if (!q) return true;
      return row.riotId.toLowerCase().includes(q);
    }).sort((a, b) => a.position - b.position);
  }, [region, queue, tier, query, sourceRows]);

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Clasificación
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Leaderboard por región y cola
          </p>
          <div className="mt-2">
            <DataSourceBadge usingMockData={usingMockData} />
          </div>
        </div>

        <div className="mb-4 flex max-w-full flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Región
            </span>
            <div
              className="inline-flex max-w-full flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
              role="group"
              aria-label="Filtro de región"
            >
              {LEADERBOARD_REGIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRegion(item)}
                  className={filterButtonClass(region === item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Cola
            </span>
            <div
              className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
              role="group"
              aria-label="Filtro de cola"
            >
              {LEADERBOARD_QUEUES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQueue(item)}
                  className={filterButtonClass(queue === item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Tier
            </span>
            <div
              className="inline-flex max-w-full flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
              role="group"
              aria-label="Filtro de tier"
            >
              {LEADERBOARD_TIERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTier(item)}
                  className={filterButtonClass(tier === item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <label className="block max-w-md">
            <span className="sr-only">Buscar Riot ID</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar Riot ID…"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </label>
        </div>

        {loading ? (
          <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
            Cargando clasificación…
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
            Sin invocadores para estos filtros.
          </p>
        ) : (
          <div className="max-w-full overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="px-2 py-2.5 font-medium sm:px-3">#</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">Invocador</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">Tier</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">V / D</th>
                  <th className="px-2 py-2.5 font-medium sm:px-3">Top 3</th>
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
                          className="font-medium text-[var(--text)] hover:text-[var(--accent)]"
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
                              {formatLeaderboardTier(row.tier)}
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
                          {row.topChamps.map((champ) => (
                            <Link
                              key={champ.championKey}
                              href={championPath(champ.championKey)}
                              title={champ.championName}
                            >
                              <AssetIcon
                                src={champ.iconUrl}
                                alt={champ.championName}
                                size={22}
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
