import type { DashboardResponse } from "@/lib/api";
import type { MatchHistoryMatch } from "@/lib/history-types";
import { challengeTierEs } from "@/lib/labels";
import { ChallengeCard } from "./ChallengeCard";
import { CustomChallenges } from "./CustomChallenges";

type Props = {
  challenges: DashboardResponse["challenges"];
  matches: MatchHistoryMatch[];
  riotId: string;
  region: string;
};

export function ChallengesSection({
  challenges,
  matches,
  riotId,
  region,
}: Props) {
  const { official, app } = challenges;
  const counted = matches.filter((match) => !match.remake).length;

  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">Retos</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Oficiales de Riot, de lolesvida y los tuyos.
      </p>

      <CustomChallenges riotId={riotId} region={region} matches={matches} />

      <h3 className="mt-8 text-sm font-medium text-[var(--text)]">
        Retos de lolesvida
      </h3>
      {counted === 0 ? (
        <p className="mt-2 text-sm text-[var(--muted)]">
          Sin partidas recientes para calcularlos.
        </p>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {app.map((row) => (
            <ChallengeCard
              key={row.slug}
              name={row.name}
              description={row.description}
              detail={row.detail}
              value={String(row.progress)}
              target={String(row.target)}
              unit={row.unit}
              percent={row.percent}
              completed={row.completed}
            />
          ))}
        </div>
      )}

      <div className="mt-8 rounded-md border border-[var(--border)] bg-[var(--bg)] px-4 py-4">
        <h3 className="text-xs uppercase tracking-wide text-[var(--muted)]">
          Oficiales de Riot
        </h3>
        {!official.available ? (
          <p className="mt-2 text-sm text-[var(--muted)]">
            Riot no entregó los retos oficiales de este perfil.
          </p>
        ) : (
          <>
            <p className="mt-1 text-lg font-semibold text-[var(--text)]">
              {official.title}
              {official.totalPoints !== null && (
                <span className="ml-2 text-base font-medium tabular text-[var(--muted)]">
                  {official.totalPoints.toLocaleString("es-MX")} pts
                </span>
              )}
            </p>
            {official.closestToNextTier.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">
                Sin retos cercanos al siguiente nivel.
              </p>
            ) : (
              <>
                <p className="mt-3 text-xs text-[var(--muted)]">
                  Los más cercanos a subir de nivel:
                </p>
                <ul className="mt-2 space-y-2 text-sm text-[var(--muted)]">
                  {official.closestToNextTier.map((row) => (
                    <li key={row.challengeId}>
                      <span className="font-medium text-[var(--text)]">
                        {row.name}
                      </span>{" "}
                      · siguiente nivel {challengeTierEs(row.nextLevel)}:{" "}
                      <span className="tabular">
                        {row.value.toLocaleString("es-MX")} /{" "}
                        {row.target.toLocaleString("es-MX")} ({row.percent}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
