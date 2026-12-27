"use client";

import { useMemo } from "react";
import type { MatchHistoryMatch } from "@/lib/history-types";
import { rolesFromHistory } from "@/lib/roles";
import { wrTextClass } from "@/lib/stats";

export function RolesPlayedCard({ matches }: { matches: MatchHistoryMatch[] }) {
  const roles = useMemo(() => rolesFromHistory(matches), [matches]);

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        Roles jugados
      </p>
      {roles.every((role) => role.games === 0) && (
        <p className="mt-3 text-sm text-[var(--muted)]">
          Sin partidas recientes en la Grieta.
        </p>
      )}
      <ul className="mt-3 space-y-2.5">
        {roles.map((role) => (
          <li key={role.role}>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-[var(--text)]">{role.role}</span>
              <span className="tabular text-[var(--muted)]">
                {role.share}%
                <span className="px-1">·</span>
                {role.games === 0 ? (
                  "—"
                ) : (
                  <span className={wrTextClass(role.winrate)}>
                    {role.winrate.toFixed(0)}% WR
                  </span>
                )}
              </span>
            </div>
            <div
              className="mt-1 h-1 overflow-hidden rounded-full bg-[var(--border)]"
              role="img"
              aria-label={`${role.role}: ${role.share}% de las partidas, ${
                role.games === 0 ? "sin partidas" : `${role.winrate.toFixed(0)}% de victorias`
              }`}
            >
              <div
                className="h-full bg-[var(--accent)]"
                style={{ width: `${role.share}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
