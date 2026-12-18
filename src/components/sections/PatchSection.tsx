import { DashboardResponse } from "@/lib/api";
import { verdictLabel } from "@/lib/labels";

type Props = { patch: DashboardResponse["patchImpact"] };

export function PatchSection({ patch }: Props) {
  const verdictColor =
    patch.verdict === "helps"
      ? "text-[var(--good)]"
      : patch.verdict === "hurts"
        ? "text-[var(--bad)]"
        : "text-[var(--warn)]";

  const buffs = patch.relevantChanges.filter((c) =>
    /buff/i.test(c.changeType),
  );
  const nerfs = patch.relevantChanges.filter((c) =>
    /nerf/i.test(c.changeType),
  );
  const other = patch.relevantChanges.filter(
    (c) => !/buff|nerf/i.test(c.changeType),
  );

  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">
        Parche {patch.patchVersion}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Buffs y nerfs cruzados con tus mains (DD {patch.dataDragonVersion}).
      </p>

      <p className={`mt-4 text-2xl font-semibold ${verdictColor}`}>
        {verdictLabel(patch.verdict)}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-[var(--text)]">
        {patch.verdictText}
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--good)]">Buffs</h3>
          {buffs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Sin buffs en tus mains.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {buffs.map((c) => (
                <li key={`${c.championId}-buff`}>
                  <span className="font-medium text-[var(--text)]">
                    {c.championName}
                  </span>
                  <p className="text-[var(--muted)]">{c.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-[var(--bad)]">Nerfs</h3>
          {nerfs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Sin nerfs en tus mains.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {nerfs.map((c) => (
                <li key={`${c.championId}-nerf`}>
                  <span className="font-medium text-[var(--text)]">
                    {c.championName}
                  </span>
                  <p className="text-[var(--muted)]">{c.summary}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {other.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-medium text-[var(--text)]">Otros</h3>
          <ul className="space-y-1 text-sm text-[var(--muted)]">
            {other.map((c) => (
              <li key={`${c.championId}-other`}>
                <span className="text-[var(--text)]">{c.championName}</span> ·{" "}
                {c.changeType}: {c.summary}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6">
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
    </section>
  );
}
