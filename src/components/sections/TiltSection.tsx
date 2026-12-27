"use client";

import { useMemo } from "react";
import type { MatchHistoryMatch } from "@/lib/history-types";
import { winrateOf } from "@/lib/stats";
import { DashboardResponse } from "@/lib/api";
import { tiltLabel } from "@/lib/labels";

type Props = {
  tilt: DashboardResponse["tilt"];
  matches: MatchHistoryMatch[];
};

/** Runs in the browser, so the hours follow the visitor's time zone. */
function performanceByHour(matches: MatchHistoryMatch[]) {
  const hours = new Map<number, { games: number; wins: number }>();
  for (const match of matches) {
    if (match.remake) continue;
    const startedAt = Date.parse(match.playedAt) - match.durationSeconds * 1000;
    const hour = new Date(startedAt).getHours();
    const row = hours.get(hour) ?? { games: 0, wins: 0 };
    row.games += 1;
    if (match.win) row.wins += 1;
    hours.set(hour, row);
  }
  const pad = (hour: number) => String(hour % 24).padStart(2, "0");
  return [...hours.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([hour, row]) => ({
      hour,
      label: `${pad(hour)}:00–${pad(hour + 1)}:00`,
      games: row.games,
      winrate: winrateOf(row.wins, row.games - row.wins),
    }));
}

export function TiltSection({ tilt, matches }: Props) {
  const hours = useMemo(() => performanceByHour(matches), [matches]);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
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
        Una sesión termina cuando pasan más de 45 min entre el final de una
        partida y el inicio de la siguiente. Los remakes no cuentan.
      </p>

      <div className="mt-5 flex flex-wrap gap-8">
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Tilt actual
          </p>
          {tilt.tilt.recentGames === 0 ? (
            <p className="text-3xl font-semibold text-[var(--muted)]">
              Sin datos
            </p>
          ) : (
            <>
              <p className={`text-3xl font-semibold ${indicatorColor}`}>
                {tiltLabel(tilt.tilt.indicator)}
              </p>
              <p className="text-sm text-[var(--muted)]">
                Últimas {tilt.tilt.recentGames} · puntaje{" "}
                <span className="tabular">{tilt.tilt.score}</span>/100 · WR{" "}
                <span className="tabular">{tilt.tilt.recentWinrate}</span>% ·
                KDA <span className="tabular">{tilt.tilt.recentKda}</span>
              </p>
            </>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Sesiones
          </p>
          <p className="text-2xl font-semibold tabular text-[var(--text)]">
            {tilt.sessionCount}
          </p>
          <p className="text-sm text-[var(--muted)]">
            Partidas en la última:{" "}
            <span className="tabular">{tilt.lastSessionLength}</span>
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
                    {row.games > 0 ? `${row.winrate}% (${row.games})` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
              Rendimiento por hora de inicio
            </h3>
            <p className="mb-2 text-xs text-[var(--muted)]">
              Tu zona horaria: {timeZone}
            </p>
            {hours.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Sin muestras horarias.
              </p>
            ) : (
              <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                {hours.map((h) => (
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
