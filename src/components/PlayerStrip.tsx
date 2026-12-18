"use client";

import { useState } from "react";
import { DashboardResponse } from "@/lib/api";
import { profileIconUrl } from "@/lib/ddragon";
import type { MatchQueue } from "@/lib/history-types";
import { regionLabel } from "@/lib/regions";
import { pickSoloFlex } from "@/lib/ranks";
import { formatStreak, streakOf, summarizeMatches, type Streak } from "@/lib/stats";
import { DemoShortcuts } from "./DemoShortcuts";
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
  onOpenProfile: (riotId: string, region: string) => void;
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
  onOpenProfile,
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
              <span className="rounded border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[11px] font-medium tabular text-[var(--accent)]">
                Parche {data.meta.patchVersion}
              </span>
            </div>
            <p className="text-sm text-[var(--muted)]">{summary}</p>
            <DemoShortcuts
              currentRiotId={data.meta.riotId}
              currentRegion={data.meta.region}
              disabled={loading}
              onPick={onOpenProfile}
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={cooling || loading}
            className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
          >
            {cooling ? `Actualizar (${coolLeft}s)` : "Actualizar"}
          </button>
          <ShareActions data={data} />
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
