import { DashboardResponse } from "@/lib/api";
import { challengeTierEs, localizeTierWords, retosLabel } from "@/lib/labels";

type Props = { challenges: DashboardResponse["challenges"] };

export function ChallengesSection({ challenges }: Props) {
  const { official, app } = challenges;

  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">Retos</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Oficiales de Riot + retos propios enfocados en ganar.
      </p>

      <div className="mt-5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-4">
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
          Oficiales Riot
        </p>
        <p className="mt-1 text-lg font-semibold text-[var(--text)]">
          {retosLabel(official.totalLevel)}
          {official.totalPoints != null && (
            <span className="ml-2 text-base font-medium tabular text-[var(--muted)]">
              {official.totalPoints.toLocaleString("es-MX")} pts
            </span>
          )}
        </p>
        {official.closestToNextTier.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--muted)]">
            Sin progreso oficial disponible.
          </p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
            {official.closestToNextTier.map((c) => (
              <li key={c.challengeId}>
                <span className="font-medium text-[var(--text)]">
                  {challengeTierEs(c.level) || c.level}
                </span>
                {" · "}
                p<span className="tabular">{c.percentile}</span>
                {c.note ? ` — ${localizeTierWords(c.note)}` : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <h3 className="mt-6 text-sm font-medium text-[var(--text)]">
        Retos de la app (ganar)
      </h3>
      {app.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--muted)]">Sin retos sembrados.</p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {app.map((c) => (
            <div
              key={c.slug}
              className="border border-[var(--border)] px-3 py-3"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-[var(--text)]">{c.name}</p>
                <span
                  className={`text-xs tabular ${
                    c.completed ? "text-[var(--good)]" : "text-[var(--muted)]"
                  }`}
                >
                  {c.completed ? "Hecho" : `${c.percent}%`}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">{c.description}</p>
              <div className="mt-2 h-1 overflow-hidden rounded bg-[var(--border)]">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${Math.min(100, c.percent)}%` }}
                />
              </div>
              <p className="mt-1 text-xs tabular text-[var(--muted)]">
                {c.progress} / {c.target} {c.unit}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
