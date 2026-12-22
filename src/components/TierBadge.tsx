import type { MetaTier } from "@/lib/meta";

const TONE: Record<MetaTier, string> = {
  "S+": "bg-[var(--accent)]/15 text-[var(--accent)]",
  S: "bg-[var(--good)]/15 text-[var(--good)]",
  A: "bg-[var(--warn)]/15 text-[var(--warn)]",
  B: "bg-[var(--border)] text-[var(--muted)]",
};

export function TierBadge({ tier }: { tier: MetaTier }) {
  return (
    <span
      className={`inline-flex min-w-[2rem] justify-center rounded px-1.5 py-0.5 text-xs font-semibold tabular ${TONE[tier]}`}
    >
      {tier}
    </span>
  );
}
