"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AssetIcon } from "@/components/AssetIcon";
import { ChampRow, DashboardResponse } from "@/lib/api";
import { championPath } from "@/lib/champion-path";
import { wrBarClass, wrTextClass } from "@/lib/stats";

type Props = { pool: DashboardResponse["pool"] };
type MapFilter = "all" | "sr" | "aram";
type SortKey = "games" | "winrate" | "kda" | "csPerMin";
type SortDir = "asc" | "desc";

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

const SORTS: { id: SortKey; label: string }[] = [
  { id: "games", label: "Partidas" },
  { id: "winrate", label: "WR%" },
  { id: "kda", label: "KDA" },
  { id: "csPerMin", label: "CS/min" },
];

function sortValue(row: ChampRow, key: SortKey): number {
  if (key === "csPerMin") return row.csPerMin ?? -1;
  return row[key];
}

export function PoolTable({ pool }: Props) {
  const [filter, setFilter] = useState<MapFilter>("sr");
  const [sortKey, setSortKey] = useState<SortKey>("games");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir("desc");
  }

  const rows = useMemo(() => {
    const ordered = [...pool.mains, ...pool.traps, ...pool.situational];
    const seen = new Set<number>();
    const dir = sortDir === "asc" ? 1 : -1;
    return ordered
      .filter((row) => {
        if (seen.has(row.championId)) return false;
        seen.add(row.championId);
        return matchesFilter(row, filter);
      })
      .sort((a, b) => {
        const delta = sortValue(a, sortKey) - sortValue(b, sortKey);
        if (delta !== 0) return delta * dir;
        return b.games - a.games;
      });
  }, [pool, filter, sortKey, sortDir]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text)]">Pool real</h2>
          <p className="text-sm text-[var(--muted)]">
            <span className="tabular">{pool.summary.analyzedGames}</span> partidas ·{" "}
            <span className="tabular">{pool.summary.srGames}</span> Grieta ·{" "}
            <span className="tabular">{pool.summary.aramGames}</span> ARAM
          </p>
        </div>
        <div
          className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
          role="group"
          aria-label="Filtro de mapa"
        >
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded px-3 py-1.5 text-sm transition ${
                filter === item.id
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
          Sin campeones para este filtro.
        </p>
      ) : (
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-2 py-2 font-medium sm:px-3">Campeón</th>
                {SORTS.map((column) => {
                  const active = sortKey === column.id;
                  return (
                    <th
                      key={column.id}
                      className="p-0 font-medium"
                      aria-sort={
                        active
                          ? sortDir === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className={`inline-flex w-full items-center gap-1 px-2 py-2 text-left sm:px-3 ${
                          active ? "text-[var(--text)]" : "hover:text-[var(--text)]"
                        }`}
                      >
                        {column.label}
                        <span className="text-[10px] text-[var(--accent)]" aria-hidden>
                          {active ? (sortDir === "desc" ? "↓" : "↑") : ""}
                        </span>
                      </button>
                    </th>
                  );
                })}
                <th className="px-2 py-2 font-medium sm:px-3">Tipo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((champ) => (
                <tr
                  key={champ.championId}
                  className="border-b border-[var(--border)] last:border-0"
                >
                  <td className="px-2 py-2.5 sm:px-3">
                    <Link
                      href={championPath(champ.championKey)}
                      className="flex items-center gap-2 hover:text-[var(--accent)]"
                    >
                      <AssetIcon src={champ.iconUrl} alt="" size={28} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text)]">
                          {champ.championName}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          M{champ.masteryLevel} · {champ.primaryQueue}
                        </p>
                      </div>
                    </Link>
                  </td>
                  <td className="tabular px-2 py-2.5 text-[var(--text)] sm:px-3">
                    {champ.games}
                  </td>
                  <td className="px-2 py-2.5 sm:px-3">
                    <div className={`tabular ${wrTextClass(champ.winrate)}`}>
                      {champ.winrate.toFixed(1)}%
                    </div>
                    <div
                      className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-[var(--border)]"
                      aria-hidden
                    >
                      <div
                        className={`h-full ${wrBarClass(champ.winrate)}`}
                        style={{
                          width: `${Math.max(0, Math.min(100, champ.winrate))}%`,
                        }}
                      />
                    </div>
                  </td>
                  <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                    {champ.kda}
                  </td>
                  <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                    {champ.csPerMin != null ? champ.csPerMin.toFixed(1) : "—"}
                  </td>
                  <td className="px-2 py-2.5 sm:px-3">
                    <Pill kind={champ.classification} />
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
