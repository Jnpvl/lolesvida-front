"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardResponse } from "@/lib/api";
import { profileIconUrl } from "@/lib/ddragon";
import { isFavorite, subscribeFavorites, toggleFavorite } from "@/lib/favorites";
import type { MatchQueue } from "@/lib/history-types";
import { regionLabel } from "@/lib/regions";
import { pickSoloFlex } from "@/lib/ranks";
import {
  formatStreak,
  formatUpdatedAgo,
  streakOf,
  summarizeMatches,
  type Streak,
} from "@/lib/stats";
import { RankBadge } from "./RankBadge";
import { DataSourceBadge } from "./DataSourceBadge";
import { ShareActions } from "./ShareActions";
import { WinLossBar } from "./WinLossBar";

type Props = {
  data: DashboardResponse;
  onRefresh: () => void;
  cooling: boolean;
  coolLeft: number;
  loading: boolean;
  refreshing: boolean;
  updatedAt: number | null;
};

function queueStreak(
  matches: DashboardResponse["matchHistory"],
  queue: MatchQueue,
): Streak | undefined {
  const rows = (matches ?? []).filter((match) => match.queue === queue);
  if (rows.length === 0) return undefined;
  return streakOf(rows.map((match) => match.win));
}

export function PlayerStrip({
  data,
  onRefresh,
  cooling,
  coolLeft,
  loading,
  refreshing,
  updatedAt,
}: Props) {
  const { solo, flex } = pickSoloFlex(data.rank ?? []);
  const [iconOk, setIconOk] = useState(true);
  const iconSrc =
    data.meta.profileIconUrl ||
    (data.meta.profileIconId != null
      ? profileIconUrl(data.meta.profileIconId)
      : profileIconUrl(29));
  const level = data.meta.summonerLevel ?? "—";
  const summary =
    data.meta.briefSummary ||
    `${data.meta.matchCount} partidas · parche ${data.meta.patchVersion}`;
  const recent = data.matchHistory ?? [];
  const recentSummary = summarizeMatches(recent);
  const soloStreak = queueStreak(data.matchHistory, "Solo/Duo");
  const flexStreak = queueStreak(data.matchHistory, "Flex");
  const [favorite, setFavorite] = useState(false);
  const [clock, setClock] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setFavorite(isFavorite(data.meta.riotId, data.meta.region));
    sync();
    return subscribeFavorites(sync);
  }, [data.meta.riotId, data.meta.region]);

  useEffect(() => {
    setClock(Date.now());
    const id = window.setInterval(() => setClock(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [updatedAt]);

  return (
    <div className="flex flex-col gap-4 rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3 sm:gap-4">
          <div className="relative shrink-0 pb-2">
            {iconOk ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={iconSrc}
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 rounded-md border border-[var(--border)] bg-[var(--bg)] object-cover"
                onError={() => setIconOk(false)}
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--muted)]">
                ID
              </div>
            )}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 text-[10px] font-medium tabular text-[var(--text)]">
              {level}
            </span>
          </div>

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h1 className="truncate text-xl font-semibold text-[var(--text)]">
                {data.meta.riotId}
              </h1>
              <span className="text-sm text-[var(--muted)]">
                {regionLabel(data.meta.region)}
              </span>
              <Link
                href="/patch"
                className="rounded border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[11px] font-medium tabular text-[var(--accent)] hover:border-[var(--accent)]/50"
              >
                Parche {data.meta.patchVersion}
              </Link>
            </div>
            <p className="text-sm text-[var(--muted)]">{summary}</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={favorite}
              onClick={() => {
                const next = toggleFavorite(data.meta.riotId, data.meta.region);
                setFavorite(next.saved);
              }}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-sm ${
                favorite
                  ? "border-[var(--warn)]/50 bg-[var(--warn)]/10 text-[var(--text)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
              }`}
            >
              <StarIcon filled={favorite} />
              {favorite ? "En favoritos" : "Guardar en favoritos"}
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={cooling || loading || refreshing}
              title={cooling ? `Disponible en ${coolLeft}s` : undefined}
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
            >
              {refreshing ? "Actualizando…" : "Actualizar"}
            </button>
            <ShareActions data={data} />
          </div>
          <p className="min-h-4 text-[11px] text-[var(--muted)]">
            {refreshing
              ? "Actualizando…"
              : clock != null && updatedAt != null
                ? `${formatUpdatedAgo(updatedAt, clock)}${
                    cooling ? ` · disponible en ${coolLeft}s` : ""
                  }`
                : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <RankBadge
          entry={solo}
          queueFallbackLabel="Solo/Duo"
          streak={soloStreak}
        />
        <RankBadge entry={flex} queueFallbackLabel="Flex" streak={flexStreak} />
        {recent.length > 0 && (
          <div className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 sm:w-auto sm:min-w-[12.5rem]">
            <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
              Últimas {recent.length}
            </p>
            <div className="mt-1">
              <WinLossBar
                wins={recentSummary.wins}
                losses={recentSummary.losses}
                size="sm"
              />
            </div>
            <p
              className={`mt-1 text-[11px] ${
                recentSummary.streak.count === 0
                  ? "text-[var(--muted)]"
                  : recentSummary.streak.kind === "win"
                    ? "text-[var(--good)]"
                    : "text-[var(--bad)]"
              }`}
            >
              Racha: {formatStreak(recentSummary.streak)}
            </p>
          </div>
        )}
      </div>

      <DataSourceBadge
        usingMockData={data.meta.usingMockData || data.meta.dataSource === "mock"}
      />
    </div>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`h-3.5 w-3.5 ${filled ? "text-[var(--warn)]" : "text-[var(--muted)]"}`}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M8 1.6l1.55 3.24 3.57.46-2.62 2.48.66 3.54L8 9.62l-3.16 1.7.66-3.54-2.62-2.48 3.57-.46L8 1.6z" />
    </svg>
  );
}
