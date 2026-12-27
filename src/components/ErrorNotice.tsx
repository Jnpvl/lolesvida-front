import type { FriendlyError } from "@/lib/api";

type Props = {
  error: FriendlyError;
  onRetry?: () => void;
  className?: string;
};

export function ErrorNotice({ error, onRetry, className = "" }: Props) {
  return (
    <div
      role="alert"
      className={`flex flex-col gap-3 rounded-md border border-[var(--bad)]/40 bg-[var(--bad)]/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        <p className="font-semibold text-[var(--text)]">{error.title}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{error.detail}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="h-10 shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--accent)]"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
      {children}
    </p>
  );
}
