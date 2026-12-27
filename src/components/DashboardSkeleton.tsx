function Block({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[var(--border)]/60 ${className}`}
      aria-hidden
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div
      className="space-y-4"
      aria-busy="true"
    >
      <p role="status" className="text-sm text-[var(--muted)]">
        Cargando partidas de Riot. La primera vez puede tardar unos segundos.
      </p>
      <Block className="h-8 w-64" />
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Block className="h-72" />
        <div className="space-y-4">
          <Block className="h-32" />
          <Block className="h-32" />
        </div>
      </div>
    </div>
  );
}
