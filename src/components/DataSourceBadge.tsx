type Props = {
  usingMockData: boolean;
  keyExpired?: boolean;
};

export function DataSourceBadge({ usingMockData, keyExpired }: Props) {
  if (usingMockData) {
    return (
      <p
        role="status"
        className="inline-flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]"
      >
        <span className="rounded-full bg-[var(--warn)]/15 px-2 py-0.5 font-medium text-[var(--warn)]">
          Modo demo (key pendiente/expirada)
        </span>
        {keyExpired ? (
          <span>La clave de Riot caducó. Mostramos datos de prueba.</span>
        ) : null}
      </p>
    );
  }
  return (
    <p
      role="status"
      className="inline-flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]"
    >
      <span className="rounded-full bg-[var(--good)]/15 px-2 py-0.5 font-medium text-[var(--good)]">
        En vivo · Riot API
      </span>
    </p>
  );
}
