"use client";

import { useState } from "react";
import {
  formatTierRank,
  LeagueEntry,
  queueLabel,
  tierEmblemUrl,
} from "@/lib/ranks";

type Props = {
  entry?: LeagueEntry;
  queueFallbackLabel: string;
};

export function RankBadge({ entry, queueFallbackLabel }: Props) {
  const [imgOk, setImgOk] = useState(true);
  const label = entry ? formatTierRank(entry) : "Unranked";
  const queue = entry ? queueLabel(entry.queueType) : queueFallbackLabel;
  const emblem = entry?.tier ? tierEmblemUrl(entry.tier) : null;
  const lp =
    entry?.leaguePoints != null && entry.tier
      ? `${entry.leaguePoints} LP`
      : null;
  const record =
    entry?.wins != null && entry?.losses != null
      ? `${entry.wins}W ${entry.losses}L`
      : null;

  return (
    <div className="flex min-w-[9.5rem] items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2">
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
      <div className="min-w-0 leading-tight">
        <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
          {queue}
        </p>
        <p className="truncate text-sm font-semibold text-[var(--text)]">
          {label}
        </p>
        {(lp || record) && (
          <p className="tabular text-[11px] text-[var(--muted)]">
            {[lp, record].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}
