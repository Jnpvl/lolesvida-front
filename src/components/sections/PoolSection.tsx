"use client";

import { useMemo, useState } from "react";
import { ChampRow, DashboardResponse } from "@/lib/api";

type Props = { pool: DashboardResponse["pool"] };
type MapFilter = "all" | "sr" | "aram";

function matchesFilter(row: ChampRow, filter: MapFilter) {
  if (filter === "all") return true;
  if (filter === "aram") {
    return (
      row.mapFocus === "ARAM" ||
      (row.queues["ARAM"] ?? 0) > 0
    );
  }
  // Summoner's Rift: prefer non-ARAM-heavy rows, or any with SR queues
  const aram = row.queues["ARAM"] ?? 0;
  const sr =
    (row.queues["Solo/Duo"] ?? 0) +
    (row.queues["Flex"] ?? 0) +
    (row.queues["Normal Draft"] ?? 0) +
    (row.queues["Normal Blind"] ?? 0);
  return row.mapFocus !== "ARAM" || sr > aram;
}

function ChampList({
  title,
  rows,
  tone,
}: {
  title: string;
  rows: ChampRow[];
  tone: "good" | "bad" | "neutral";
}) {
  const accent =
    tone === "good"
      ? "text-[var(--accent)]"
      : tone === "bad"
        ? "text-[var(--warn)]"
        : "text-[var(--muted)]";

  return (
    <div>
      <h3 className={`mb-3 font-[family-name:var(--font-display)] text-lg ${accent}`}>
        {title}
      </h3>
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          No champions in this bucket for the selected map filter.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {rows.map((c) => (
            <li key={c.championId} className="flex items-center gap-3 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.iconUrl}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-sm bg-[var(--panel)]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[var(--foam)]">
                  {c.championName}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {c.mapFocus} · {c.primaryQueue} · M{c.masteryLevel}
                </p>
              </div>
              <div className="text-right text-sm">
                <p className="font-[family-name:var(--font-display)] text-[var(--foam)]">
                  {c.winrate}%
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {c.wins}/{c.games} · KDA {c.kda}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const FILTERS: { id: MapFilter; label: string }[] = [
  { id: "all", label: "All maps" },
  { id: "sr", label: "Summoner's Rift" },
  { id: "aram", label: "ARAM" },
];

export function PoolSection({ pool }: Props) {
  const [filter, setFilter] = useState<MapFilter>("all");

  const mains = useMemo(
    () => pool.mains.filter((r) => matchesFilter(r, filter)),
    [pool.mains, filter],
  );
  const traps = useMemo(
    () => pool.traps.filter((r) => matchesFilter(r, filter)),
    [pool.traps, filter],
  );
  const situational = useMemo(
    () =>
      pool.situational.filter((r) => matchesFilter(r, filter)).slice(0, 8),
    [pool.situational, filter],
  );

  const emptyPool =
    pool.summary.analyzedGames === 0 && pool.all.length === 0;

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--foam)]">
            Champion pool
          </h2>
          <p className="mt-2 max-w-2xl text-[var(--muted)]">
            Summoner&apos;s Rift + ARAM only. Mains need volume and winrate;
            traps are picks you keep playing despite a weak record.
          </p>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Map filter"
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md border px-3 py-2 text-sm transition ${
                filter === f.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                  : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--foam)]/30 hover:text-[var(--foam)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-sm text-[var(--muted)]">
        {pool.summary.analyzedGames} games · {pool.summary.srGames} SR ·{" "}
        {pool.summary.aramGames} ARAM · {pool.summary.uniqueChampions} champions
      </p>

      {emptyPool ? (
        <p className="mt-8 rounded-md border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
          No ranked/normal/ARAM games in the recent window to classify a pool.
        </p>
      ) : (
        <div className="mt-8 grid gap-10 md:grid-cols-3">
          <ChampList title="Real mains" rows={mains} tone="good" />
          <ChampList title="Trap picks" rows={traps} tone="bad" />
          <ChampList title="Situational" rows={situational} tone="neutral" />
        </div>
      )}
    </section>
  );
}
