"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchDashboard,
  friendlyApiError,
  type DashboardResponse,
  type FriendlyError,
} from "@/lib/api";
import { tiltLabel, verdictLabel } from "@/lib/labels";
import { saveRecentSearch } from "@/lib/recent-searches";
import { AdSlot } from "./AdSlot";
import { AppHeader } from "./AppHeader";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { ErrorNotice } from "./ErrorNotice";
import { usePatchLabel } from "./PatchProvider";
import { PlayerStrip } from "./PlayerStrip";
import { RolesPlayedCard } from "./RolesPlayedCard";
import { ChallengesSection } from "./sections/ChallengesSection";
import { HistorySection, type HistoryView } from "./sections/HistorySection";
import { LiveGameSection } from "./sections/LiveGameSection";
import { PatchSection } from "./sections/PatchSection";
import { PoolTable } from "./sections/PoolTable";
import { TeammatesCard } from "./sections/TeammatesSection";
import { TiltSection } from "./sections/TiltSection";

type TabId = "historial" | "live" | "pool" | "tilt" | "challenges" | "patch";

/** Matches the time the server keeps a finished profile. */
const REFRESH_COOLDOWN_MS = 30_000;

type Props = { riotId: string; region: string };

export function DashboardView({ riotId, region }: Props) {
  const patchLabel = usePatchLabel();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>("historial");
  const [historyView, setHistoryView] = useState<HistoryView>("partidas");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const request = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(null);
    try {
      const next = await fetchDashboard(riotId, region, controller.signal);
      if (controller.signal.aborted) return;
      setData(next);
      saveRecentSearch(next.meta.riotId, next.meta.region);
      setNow(Date.now());
      setCooldownUntil(Date.now() + REFRESH_COOLDOWN_MS);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(friendlyApiError(err));
    }
    setLoading(false);
  }, [riotId, region]);

  useEffect(() => {
    setData(null);
    setHistoryView("partidas");
    void load();
    return () => request.current?.abort();
  }, [load]);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  const cooling = cooldownUntil > now;
  const coolLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  const tabs: { id: TabId; label: string }[] = [
    { id: "historial", label: "Historial" },
    { id: "live", label: "En vivo" },
    { id: "pool", label: "Pool real" },
    { id: "tilt", label: "Tilt y sesiones" },
    { id: "challenges", label: "Retos" },
    { id: "patch", label: patchLabel },
  ];

  return (
    <div className="min-h-[70vh]">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {error && (
          <ErrorNotice
            error={error}
            onRetry={() => void load()}
            className="mb-6"
          />
        )}

        {!data && !error && <DashboardSkeleton />}
        {!data && error && <h1 className="sr-only">{riotId}</h1>}

        {data && (
          <div className="min-w-0 space-y-6">
            <PlayerStrip
              data={data}
              onRefresh={() => void load()}
              cooling={cooling}
              coolLeft={coolLeft}
              refreshing={loading}
            />

            {data.meta.matchCount < data.meta.requestedMatches && (
              <p
                role="status"
                className="rounded-md border border-[var(--warn)]/40 bg-[var(--warn)]/5 px-4 py-3 text-sm text-[var(--text)]"
              >
                Se analizaron {data.meta.matchCount} de{" "}
                {data.meta.requestedMatches} partidas porque Riot no entregó el
                resto. Actualiza en un par de minutos para completarlas.
              </p>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="min-w-0 space-y-4">
                <nav
                  className="scroll-quiet flex gap-1 border-b border-[var(--border)]"
                  aria-label="Módulos"
                >
                  {tabs.map((item) => {
                    const live = item.id === "live" && data.liveGame !== null;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={tab === item.id}
                        onClick={() => setTab(item.id)}
                        className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 text-sm transition ${
                          tab === item.id
                            ? "border-[var(--accent)] font-medium text-[var(--text)]"
                            : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
                        }`}
                      >
                        {item.label}
                        {live && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--good)]">
                            <span className="sr-only">, en partida</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                  {tab === "historial" && (
                    <HistorySection
                      key={data.meta.puuid}
                      matches={data.matchHistory}
                      teammates={data.teammates}
                      view={historyView}
                      onViewChange={setHistoryView}
                    />
                  )}
                  {tab === "live" && (
                    <LiveGameSection
                      game={data.liveGame}
                      status={data.liveGameStatus}
                    />
                  )}
                  {tab === "pool" && <PoolTable pool={data.pool} />}
                  {tab === "tilt" && (
                    <TiltSection tilt={data.tilt} matches={data.matchHistory} />
                  )}
                  {tab === "challenges" && (
                    <ChallengesSection
                      key={data.meta.puuid}
                      challenges={data.challenges}
                      matches={data.matchHistory}
                      riotId={data.meta.riotId}
                      region={data.meta.region}
                    />
                  )}
                  {tab === "patch" && <PatchSection patch={data.patchImpact} />}
                </div>
              </div>

              <aside
                aria-label="Resumen del perfil"
                className="space-y-4 lg:sticky lg:top-4 lg:self-start"
              >
                <TeammatesCard
                  teammates={data.teammates}
                  onShowAll={() => {
                    setTab("historial");
                    setHistoryView("companeros");
                  }}
                />
                <RolesPlayedCard matches={data.matchHistory} />
                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    Regla de paro de tilt
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">
                    {data.tilt.stopRule}
                  </p>
                  {data.tilt.tilt.recentGames > 0 && (
                    <p className="mt-3 text-xs text-[var(--muted)]">
                      Estado:{" "}
                      <span className="text-[var(--text)]">
                        {tiltLabel(data.tilt.tilt.indicator)}
                      </span>{" "}
                      · puntaje{" "}
                      <span className="tabular">{data.tilt.tilt.score}</span>
                    </p>
                  )}
                </div>
                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    Impacto del parche
                  </p>
                  {data.patchImpact.relevantChanges.length > 0 && (
                    <p className="mt-2 text-base font-semibold text-[var(--text)]">
                      {verdictLabel(data.patchImpact.verdict)}
                    </p>
                  )}
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                    {data.patchImpact.verdictText}
                  </p>
                </div>
                <AdSlot slotId="sidebar-rail" label="Anuncio lateral" />
              </aside>
            </div>

            <AdSlot
              slotId="dashboard-bottom"
              label="Anuncio inferior"
              className="mt-2"
            />
          </div>
        )}
      </main>
    </div>
  );
}
