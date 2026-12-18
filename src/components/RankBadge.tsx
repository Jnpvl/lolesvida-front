"use client";

import { useState } from "react";
import { WinLossBar } from "./WinLossBar";
import {
  formatTierRank,
  LeagueEntry,
  queueLabel,
  tierEmblemUrl,
} from "@/lib/ranks";
import { formatStreak, type Streak } from "@/lib/stats";

type Props = {
  entry?: LeagueEntry;
  queueFallbackLabel: string;
  streak?: Streak;
};

export function RankBadge({ entry, queueFallbackLabel, streak }: Props) {
  const [imgOk, setImgOk] = useState(true);
  const label = entry ? formatTierRank(entry) : "Sin clasificar";
  const queue = entry ? queueLabel(entry.queueType) : queueFallbackLabel;
  const emblem = entry?.tier ? tierEmblemUrl(entry.tier) : null;
  const lp =
    entry?.leaguePoints != null && entry.tier ? `${entry.leaguePoints} LP` : null;
  const hasRecord = entry?.wins != null && entry?.losses != null;
  const streakText =
    streak && streak.count > 0 ? `Racha: ${formatStreak(streak)}` : null;

  return (
    <div className="flex w-full items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 sm:w-auto sm:min-w-[12.5rem]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[var(--bg)]">
        {emblem && imgOk ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={emblem}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 object-contain"
            onError={() => setImgOk(false)}
          />
        ) : (
          <span className="text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
            —
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
          {queue}
        </p>
        <p className="truncate text-sm font-semibold text-[var(--text)]">{label}</p>
        {lp && <p className="tabular text-[11px] text-[var(--muted)]">{lp}</p>}
        {hasRecord && (
          <WinLossBar
            wins={entry.wins ?? 0}
            losses={entry.losses ?? 0}
            size="sm"
            className="mt-1"
          />
        )}
        {streakText && (
          <p
            className={`mt-1 text-[11px] ${
              streak?.kind === "win" ? "text-[var(--good)]" : "text-[var(--bad)]"
            }`}
          >
            {streakText}
          </p>
        )}
      </div>
    </div>
  );
}
