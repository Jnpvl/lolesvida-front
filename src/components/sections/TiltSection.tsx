import { DashboardResponse } from "@/lib/api";
import { tiltLabel } from "@/lib/labels";

type Props = { tilt: DashboardResponse["tilt"] };

export function TiltSection({ tilt }: Props) {
  const indicatorColor =
    tilt.tilt.indicator === "tilted"
      ? "text-[var(--bad)]"
      : tilt.tilt.indicator === "warming"
        ? "text-[var(--warn)]"
        : "text-[var(--good)]";

  return (
    <section>
      <h2 className="text-lg font-semibold text-[var(--text)]">
        Tilt y sesiones
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Partidas con menos de 45 min entre ellas forman una sesión.
      </p>

      <div className="mt-5 flex flex-wrap gap-8">
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Tilt actual
          </p>
          <p className={`text-3xl font-semibold ${indicatorColor}`}>
            {tiltLabel(tilt.tilt.indicator)}
          </p>
          <p className="text-sm text-[var(--muted)]">
            Puntaje <span className="tabular">{tilt.tilt.score}</span>/100 · WR{" "}
            <span className="tabular">{tilt.tilt.recentWinrate}</span>% · KDA{" "}
            <span className="tabular">{tilt.tilt.recentKda}</span>
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Sesiones
          </p>
          <p className="text-2xl font-semibold tabular text-[var(--text)]">
            {tilt.sessionCount}
          </p>
          <p className="text-sm text-[var(--muted)]">
            Longitud actual:{" "}
            <span className="tabular">{tilt.currentSessionLength}</span>
          </p>
        </div>
      </div>

      <p className="mt-5 border-l-2 border-[var(--accent)] pl-3 text-sm text-[var(--text)]">
        {tilt.stopRule}
      </p>

      {tilt.sessionCount === 0 ? (
        <p className="mt-6 text-sm text-[var(--muted)]">
          Aún no hay suficientes partidas para sesiones.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
              WR por partida en sesión
            </h3>
            <ul className="space-y-2">
              {tilt.winrateByGameInSession.map((row) => (
                <li
                  key={row.gameInSession}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="w-8 text-[var(--muted)]">
                    #{row.gameInSession}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded bg-[var(--border)]">
                    <div
                      className="h-full bg-[var(--accent)]"
                      style={{ width: `${Math.min(100, row.winrate)}%` }}
                    />
                  </div>
                  <span className="w-24 text-right tabular text-[var(--text)]">
                    {row.winrate}% ({row.games})
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
              Rendimiento por hora
            </h3>
            {tilt.performanceByHour.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Sin muestras horarias.</p>
            ) : (
              <ul className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto text-sm sm:grid-cols-3">
                {tilt.performanceByHour.map((h) => (
                  <li
                    key={h.hour}
                    className="border border-[var(--border)] px-2 py-1.5 text-[var(--text)]"
                  >
                    <span className="text-[var(--muted)]">{h.label}</span>
                    <br />
                    <span className="tabular">
                      {h.winrate}% · {h.games} part.
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
