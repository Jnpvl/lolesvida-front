"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { EmptyNotice, ErrorNotice } from "@/components/ErrorNotice";
import { FilterGroup } from "@/components/FilterGroup";
import { SampleNote } from "@/components/SampleNote";
import type { MetaPayload, MetaRow } from "@/lib/builds-types";
import { championPath } from "@/lib/champion-path";
import { championIconUrl } from "@/lib/ddragon";
import type { PlayerRole } from "@/lib/history-types";
import { SEARCH_REGIONS } from "@/lib/regions";
import { ROLES } from "@/lib/roles";
import { wrTextClass } from "@/lib/stats";
import { useApi } from "@/lib/use-api";

type RoleFilter = "all" | PlayerRole;
type SortKey = "championName" | "games" | "winrate" | "pickrate" | "banrate";

const ROLE_OPTIONS: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "Todos" },
  ...ROLES.map((role) => ({ value: role, label: role })),
];

const COLUMNS: Array<{ id: SortKey; label: string }> = [
  { id: "championName", label: "Campeón" },
  { id: "games", label: "Partidas" },
  { id: "winrate", label: "WR%" },
  { id: "pickrate", label: "Pick%" },
  { id: "banrate", label: "Ban%" },
];

/** Rows without a value always sink to the bottom. */
function compare(a: MetaRow, b: MetaRow, key: SortKey, dir: 1 | -1): number {
  if (key === "championName") {
    return a.championName.localeCompare(b.championName, "es") * dir;
  }
  const left = a[key];
  const right = b[key];
  if (left === null || right === null) {
    return Number(left === null) - Number(right === null) || b.games - a.games;
  }
  return (left - right) * dir || b.games - a.games;
}

export function MetaView() {
  const [region, setRegion] = useState("kr");
  const [role, setRole] = useState<RoleFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({
    key: "games",
    dir: -1,
  });
  const { data, error, loading, retry } = useApi<MetaPayload>("/api/meta", {
    region,
  });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.rows ?? [])
      .filter(
        (row) =>
          (role === "all" || row.role === role) &&
          (!q || row.championName.toLowerCase().includes(q)),
      )
      .sort((a, b) => compare(a, b, sort.key, sort.dir));
  }, [data, role, query, sort]);

  function toggleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === 1 ? -1 : 1 }
        : { key, dir: key === "championName" ? 1 : -1 },
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Meta en Retador
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Qué se juega y qué se banea en las partidas recientes de los mejores
            jugadores.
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
            label="Rol"
            options={ROLE_OPTIONS}
            value={role}
            onChange={setRole}
            showLabel
          />
          <input
            type="search"
            aria-label="Buscar campeón en la tabla"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar campeón…"
            className="h-10 w-full max-w-md rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
          />
        </div>

        {loading && (
          <p role="status" className="py-10 text-center text-sm text-[var(--muted)]">
            Consultando partidas de Retador…
          </p>
        )}
        {error && <ErrorNotice error={error} onRetry={retry} />}
        {data && (
          <div className="space-y-3">
            {data.sample.matches > 0 && <SampleNote sample={data.sample} />}
            {rows.length === 0 ? (
              <EmptyNotice>
                {data.rows.length === 0
                  ? "Sin datos suficientes en esta región."
                  : "Ningún campeón de la muestra coincide con estos filtros."}
              </EmptyNotice>
            ) : (
              <>
                <div className="max-w-full overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--surface)]">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                      <tr>
                        {COLUMNS.map((column) => {
                          const active = sort.key === column.id;
                          return (
                            <th
                              key={column.id}
                              className="p-0 font-medium"
                              aria-sort={
                                active
                                  ? sort.dir === 1
                                    ? "ascending"
                                    : "descending"
                                  : "none"
                              }
                            >
                              <button
                                type="button"
                                onClick={() => toggleSort(column.id)}
                                className={`inline-flex min-h-10 w-full items-center gap-1 px-2 text-left sm:px-3 ${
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
                                  {active ? (sort.dir === -1 ? "↓" : "↑") : ""}
                                </span>
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr
                          key={row.championKey}
                          className="border-b border-[var(--border)] last:border-0"
                        >
                          <td className="p-0">
                            <Link
                              href={championPath(row.championKey)}
                              prefetch={false}
                              className="flex items-center gap-2 px-2 py-2.5 hover:text-[var(--accent)] sm:px-3"
                            >
                              <AssetIcon
                                src={championIconUrl(row.championKey)}
                                alt=""
                                size={28}
                              />
                              <span className="min-w-0">
                                <span className="block truncate font-medium">
                                  {row.championName}
                                </span>
                                <span className="block text-[11px] text-[var(--muted)]">
                                  {row.role ?? "Solo baneado"}
                                </span>
                              </span>
                            </Link>
                          </td>
                          <td className="tabular px-2 py-2.5 sm:px-3">
                            {row.games}
                          </td>
                          <td className="tabular px-2 py-2.5 sm:px-3">
                            {row.winrate === null ? (
                              <span className="text-[var(--muted)]">—</span>
                            ) : (
                              <span className={wrTextClass(row.winrate)}>
                                {row.winrate.toFixed(1)}%
                              </span>
                            )}
                          </td>
                          <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                            {row.pickrate.toFixed(1)}%
                          </td>
                          <td className="tabular px-2 py-2.5 text-[var(--muted)] sm:px-3">
                            {row.banrate.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  WR% aparece con “—” cuando hay menos de 5 partidas en la
                  muestra.
                </p>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
