"use client";

import { DEMO_PROFILES } from "@/lib/mock-dashboard";

type Props = {
  currentRiotId: string;
  currentRegion: string;
  onPick: (riotId: string, region: string) => void;
  disabled?: boolean;
};

export function DemoShortcuts({
  currentRiotId,
  currentRegion,
  onPick,
  disabled,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-1 text-xs text-[var(--muted)]">
      {DEMO_PROFILES.map((profile, index) => {
        const active =
          currentRiotId.trim().toLowerCase() === profile.riotId.toLowerCase() &&
          currentRegion.trim().toLowerCase() === profile.region.toLowerCase();
        return (
          <span
            key={`${profile.region}-${profile.riotId}`}
            className="inline-flex items-center whitespace-nowrap"
          >
            {index > 0 && (
              <span className="px-1.5 text-[var(--border)]" aria-hidden>
                ·
              </span>
            )}
            <button
              type="button"
              disabled={disabled}
              aria-current={active ? "true" : undefined}
              onClick={() => {
                if (!active) onPick(profile.riotId, profile.region);
              }}
              className={
                active
                  ? "font-medium text-[var(--text)]"
                  : "hover:text-[var(--text)] disabled:opacity-50"
              }
            >
              {profile.blurb}
            </button>
          </span>
        );
      })}
    </div>
  );
}
