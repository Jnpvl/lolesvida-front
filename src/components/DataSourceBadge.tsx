type Props = { usingMockData: boolean };

export function DataSourceBadge({ usingMockData }: Props) {
  if (usingMockData) {
    return (
      <p
        role="status"
        className="inline-flex flex-wrap items-center gap-2 text-xs text-[var(--warn)]"
      >
        <span className="rounded-full bg-[var(--warn)]/15 px-2 py-0.5 font-medium">
          Mock
        </span>
        <span className="text-[var(--muted)]">
          Datos de demostración (mock). Conecta la API cuando esté lista.
        </span>
      </p>
    );
  }
  return (
    <p
      role="status"
      className="inline-flex flex-wrap items-center gap-2 text-xs text-[var(--good)]"
    >
      <span className="rounded-full bg-[var(--good)]/15 px-2 py-0.5 font-medium">
        Riot API
      </span>
      <span className="text-[var(--muted)]">Datos en vivo desde Riot Games.</span>
    </p>
  );
}
