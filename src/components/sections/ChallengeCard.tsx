import type { ReactNode } from "react";

type Props = {
  name: string;
  description: string;
  detail: string;
  value: string;
  target: string;
  unit: string;
  percent: number;
  completed: boolean;
  children?: ReactNode;
};

export function ChallengeCard({
  name,
  description,
  detail,
  value,
  target,
  unit,
  percent,
  completed,
  children,
}: Props) {
  return (
    <article className="min-w-0 rounded-md border border-[var(--border)] px-3 py-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="min-w-0 break-words font-medium text-[var(--text)]">
          {name}
        </h4>
        <span
          className={`shrink-0 text-xs tabular ${
            completed ? "text-[var(--good)]" : "text-[var(--muted)]"
          }`}
        >
          {completed ? "Hecho" : `${percent}%`}
        </span>
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
      <div
        className="mt-2 h-1 overflow-hidden rounded bg-[var(--border)]"
        aria-hidden
      >
        <div
          className="h-full bg-[var(--accent)]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-xs tabular text-[var(--text)]">
        {value} / {target} {unit}
      </p>
      <p className="mt-0.5 text-xs text-[var(--muted)]">{detail}</p>
      {children}
    </article>
  );
}
