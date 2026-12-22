"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { TierBadge } from "@/components/TierBadge";
import { championPath } from "@/lib/champion-path";
import { PATCH_DISPLAY } from "@/lib/ddragon";
import {
  META_QUEUES,
  META_ROLES,
  META_ROWS,
  tierSortValue,
  type MetaQueue,
  type MetaRoleFilter,
  type MetaRow,
  type MetaSortKey,
} from "@/lib/meta";
import { wrBarClass, wrTextClass } from "@/lib/stats";

type SortDir = "asc" | "desc";

function filterButtonClass(active: boolean) {
  return `rounded px-2.5 py-1.5 text-xs transition sm:px-3 sm:text-sm ${
    active
      ? "bg-[var(--accent)] text-white"
      : "text-[var(--muted)] hover:text-[var(--text)]"
  }`;
}

function sortValue(row: MetaRow, key: MetaSortKey): number | string {
  if (key === "tier") return tierSortValue(row.tier);
  if (key === "name") return row.championName.toLowerCase();
  return row[key];
}

export function MetaView() {
  const [role, setRole] = useState<MetaRoleFilter>("Todos");
  const [queue, setQueue] = useState<MetaQueue>("Solo/Duo");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<MetaSortKey>("tier");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(key: MetaSortKey) {
    if (sortKey === key) {
      setSortDir((dir) => (dir === "desc" ? "asc" : "desc"));
      return;
    }
    setSortKey(key);
    setSortDir(key === "name" ? "asc" : "desc");
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dir = sortDir === "asc" ? 1 : -1;
    return META_ROWS.filter((row) => {
      if (row.queue !== queue) return false;
      if (role !== "Todos" && row.role !== role) return false;
      if (!q) return true;
      return (
        row.championName.toLowerCase().includes(q) ||
        row.championKey.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      if (typeof av === "string" && typeof bv === "string") {
        return av.localeCompare(bv, "es") * dir;
      }
      const delta = Number(av) - Number(bv);
      if (delta !== 0) return delta * dir;
      return b.winrate - a.winrate;
    });
  }, [role, queue, query, sortKey, sortDir]);

  const SORTS: { id: MetaSortKey; label: string }[] = [
    { id: "name", label: "Campeón" },
    { id: "tier", label: "Tier" },
    { id: "winrate", label: "WR%" },
    { id: "pickrate", label: "Pick%" },
    { id: "banrate", label: "Ban%" },
  ];

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Meta / Tier List {PATCH_DISPLAY}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Escaneo por rol y cola · iconos Data Dragon {PATCH_DISPLAY}
          </p>
        </div>

        <div className="mb-4 flex max-w-full flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
              Rol
            </span>
            <div
              className="inline-flex max-w-full flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
              role="group"
              aria-label="Filtro de rol"
            >
              {META_ROLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={filterButtonClass(role === item)}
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
              {META_QUEUES.map((item) => (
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

          <label className="block max-w-md">
            <span className="sr-only">Buscar campeón</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar campeón…"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </label>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
            Sin campeones para estos filtros.
          </p>
        ) : (
          <div className="max-w-full overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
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
                          className={`inline-flex w-full items-center gap-1 px-2 py-2.5 text-left sm:px-3 ${
                            active
                              ? "text-[var(--text)]"
                              : "hover:text-[var(--text)]"
                          }`}
                        >
                          {column.label}
                          <span
                            className="text-[10px] text-[var(--accent)]"
                            aria-hidden
                          >
                            {active ? (sortDir === "desc" ? "↓" : "↑") : ""}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                  <th className="px-2 py-2.5 font-medium sm:px-3">Contrarios</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={`${row.championKey}-${row.queue}`}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg)]/70"
                  >
                    <td className="p-0">
                      <Link
                        href={championPath(row.championKey)}
                        className="flex items-center gap-2 px-2 py-2.5 sm:px-3"
                      >
                        <AssetIcon src={row.iconUrl} alt="" size={28} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--text)]">
                            {row.championName}
                          </p>
                          <p className="text-[11px] text-[var(--muted)]">
                            {row.role}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-2 py-2.5 sm:px-3">
                      <Link href={championPath(row.championKey)}>
                        <TierBadge tier={row.tier} />
                      </Link>
                    </td>
                    <td className="px-2 py-2.5 sm:px-3">
                      <Link href={championPath(row.championKey)} className="block">
                        <div className={`tabular ${wrTextClass(row.winrate)}`}>
                          {row.winrate.toFixed(1)}%
                        </div>
                        <div
                          className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-[var(--border)]"
                          aria-hidden
                        >
                          <div
                            className={`h-full ${wrBarClass(row.winrate)}`}
                            style={{
                              width: `${Math.max(0, Math.min(100, row.winrate))}%`,
                            }}
                          />
                        </div>
                      </Link>
                    </td>
                    <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                      <Link href={championPath(row.championKey)}>
                        {row.pickrate.toFixed(1)}%
                      </Link>
                    </td>
                    <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                      <Link href={championPath(row.championKey)}>
                        {row.banrate.toFixed(1)}%
                      </Link>
                    </td>
                    <td className="px-2 py-2.5 sm:px-3">
                      <div className="flex items-center gap-1">
                        {row.counters.map((counter) => (
                          <Link
                            key={counter.championKey}
                            href={championPath(counter.championKey)}
                            title={counter.championName}
                          >
                            <AssetIcon
                              src={counter.iconUrl}
                              alt={counter.championName}
                              size={22}
                            />
                          </Link>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
