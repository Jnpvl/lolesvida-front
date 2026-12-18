import { DashboardResponse } from "@/lib/api";

type Props = { patch: DashboardResponse["patchImpact"] };

export function PatchSection({ patch }: Props) {
  const verdictColor =
    patch.verdict === "helps"
      ? "text-[var(--good)]"
      : patch.verdict === "hurts"
        ? "text-[var(--bad)]"
        : "text-[var(--warn)]";

  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">
        Impacto del parche
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Catálogo de cambios cruzado con tu pool más jugado.
      </p>

      <p className="mt-4 text-xs uppercase tracking-wide text-[var(--muted)]">
        Parche {patch.patchVersion}
      </p>
      <p className={`text-2xl font-semibold capitalize ${verdictColor}`}>
        {patch.verdict}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text)]">
        {patch.verdictText}
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
            Relevantes a tu pool
          </h3>
          {patch.relevantChanges.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              Ningún cambio del catálogo coincide con tus mains.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {patch.relevantChanges.map((c) => (
                <li key={`${c.championId}-${c.summary}`}>
                  <span className="font-medium text-[var(--text)]">
                    {c.championName}
                  </span>{" "}
                  <span className="uppercase text-[var(--muted)]">
                    {c.changeType}
                  </span>
                  <p className="text-[var(--muted)]">{c.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
            Muestra del catálogo
          </h3>
          <ul className="space-y-1 text-sm text-[var(--muted)]">
            {patch.catalogSample.map((c) => (
              <li key={`${c.championId}-cat`}>
                <span className="text-[var(--text)]">{c.championName}</span> ·{" "}
                {c.changeType}: {c.summary}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
