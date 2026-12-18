"use client";

import { useMemo, useState } from "react";
import { ChampRow, DashboardResponse } from "@/lib/api";

type Props = { pool: DashboardResponse["pool"] };
type MapFilter = "all" | "sr" | "aram";

function matchesFilter(row: ChampRow, filter: MapFilter) {
  if (filter === "all") return true;
  if (filter === "aram") {
    return row.mapFocus === "ARAM" || (row.queues["ARAM"] ?? 0) > 0;
  }
  const aram = row.queues["ARAM"] ?? 0;
  const sr =
    (row.queues["Solo/Duo"] ?? 0) +
    (row.queues["Flex"] ?? 0) +
    (row.queues["Normal Draft"] ?? 0) +
    (row.queues["Normal Blind"] ?? 0);
  return row.mapFocus !== "ARAM" || sr > aram;
}

function Pill({ kind }: { kind: string }) {
  if (kind === "main") {
    return (
      <span className="rounded-full bg-[var(--good)]/15 px-2 py-0.5 text-xs font-medium text-[var(--good)]">
        Main real
      </span>
    );
  }
  if (kind === "trap") {
    return (
      <span className="rounded-full bg-[var(--bad)]/15 px-2 py-0.5 text-xs font-medium text-[var(--bad)]">
        Pick trampa
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[var(--warn)]/15 px-2 py-0.5 text-xs font-medium text-[var(--warn)]">
      Oportunidad
    </span>
  );
}

const FILTERS: { id: MapFilter; label: string }[] = [
  { id: "all", label: "Todo" },
  { id: "sr", label: "Grieta" },
  { id: "aram", label: "ARAM" },
];

export function PoolTable({ pool }: Props) {
  const [filter, setFilter] = useState<MapFilter>("all");

  const rows = useMemo(() => {
    const ordered = [
      ...pool.mains,
      ...pool.traps,
      ...pool.situational,
    ];
    const seen = new Set<number>();
    return ordered
      .filter((r) => {
        if (seen.has(r.championId)) return false;
        seen.add(r.championId);
        return matchesFilter(r, filter);
      })
      .sort((a, b) => b.games - a.games || b.winrate - a.winrate);
  }, [pool, filter]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text)]">Pool real</h2>
          <p className="text-sm text-[var(--muted)]">
            {pool.summary.analyzedGames} partidas · {pool.summary.srGames} Grieta
            · {pool.summary.aramGames} ARAM
          </p>
        </div>
        <div
          className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5"
          role="group"
          aria-label="Filtro de mapa"
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded px-3 py-1.5 text-sm transition ${
                filter === f.id
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
          Sin campeones para este filtro.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-2 font-medium">Campeón</th>
                <th className="px-3 py-2 font-medium">Cola</th>
                <th className="px-3 py-2 font-medium">Mapa</th>
                <th className="px-3 py-2 font-medium">WR</th>
                <th className="px-3 py-2 font-medium">Partidas</th>
                <th className="px-3 py-2 font-medium">KDA</th>
                <th className="px-3 py-2 font-medium">Tipo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.championId}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.iconUrl}
                        alt=""
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-sm bg-[var(--bg)] object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.visibility =
                            "hidden";
                        }}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text)]">
                          {c.championName}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          M{c.masteryLevel}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-[var(--muted)]">
                    {c.primaryQueue}
                  </td>
                  <td className="px-3 py-2 text-[var(--muted)]">
                    {c.mapFocus === "ARAM" ? "ARAM" : "Grieta"}
                  </td>
                  <td className="tabular px-3 py-2 text-[var(--text)]">
                    {c.winrate}%
                  </td>
                  <td className="tabular px-3 py-2 text-[var(--muted)]">
                    {c.games}
                  </td>
                  <td className="tabular px-3 py-2 text-[var(--muted)]">
                    {c.kda}
                  </td>
                  <td className="px-3 py-2">
                    <Pill kind={c.classification} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
