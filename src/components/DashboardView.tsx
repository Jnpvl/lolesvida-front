"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DashboardResponse,
  fetchDashboard,
  friendlyApiError,
} from "@/lib/api";
import { DEFAULT_REGION, DEFAULT_RIOT_ID } from "@/lib/mock-dashboard";
import { PATCH_DISPLAY } from "@/lib/ddragon";
import { tiltLabel, verdictLabel } from "@/lib/labels";
import { buildSummonerPath } from "@/lib/summoner-url";
import { DashboardSearch } from "./DashboardSearch";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { AppHeader } from "./AppHeader";
import { PlayerStrip } from "./PlayerStrip";
import { PoolTable } from "./sections/PoolTable";
import { TiltSection } from "./sections/TiltSection";
import { ChallengesSection } from "./sections/ChallengesSection";
import { PatchSection } from "./sections/PatchSection";
import { HistorySection, type HistoryView } from "./sections/HistorySection";
import { TeammatesCard } from "./sections/TeammatesSection";
import { AdSlot } from "./AdSlot";

type TabId = "historial" | "pool" | "tilt" | "challenges" | "patch";

const TABS: { id: TabId; label: string }[] = [
  { id: "historial", label: "Historial" },
  { id: "pool", label: "Pool real" },
  { id: "tilt", label: "Tilt y sesiones" },
  { id: "challenges", label: "Retos" },
  { id: "patch", label: `Parche ${PATCH_DISPLAY}` },
];

const REFRESH_COOLDOWN_MS = 15_000;

type Props = {
  initialRiotId?: string;
  initialRegion?: string;
  /** When true, skip empty search screen and load immediately. */
  autoLoad?: boolean;
  /** Push browser URL to shareable /summoner/... after search. */
  syncUrl?: boolean;
  /** Show demo profile chips under the empty-state search. */
  showDemos?: boolean;
};

export function DashboardView({
  initialRiotId = DEFAULT_RIOT_ID,
  initialRegion = DEFAULT_REGION,
  autoLoad = true,
  syncUrl = true,
  showDemos = true,
}: Props) {
  const router = useRouter();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<{
    title: string;
    detail: string;
    code?: string;
  } | null>(null);
  const [loading, setLoading] = useState(Boolean(autoLoad && initialRiotId));
  const [tab, setTab] = useState<TabId>("historial");
  const [historyView, setHistoryView] = useState<HistoryView>("partidas");
  const [lastQuery, setLastQuery] = useState<{
    riotId: string;
    region: string;
  } | null>(
    initialRiotId && initialRegion
      ? { riotId: initialRiotId, region: initialRegion }
      : null,
  );
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  const onSearch = useCallback(
    async (riotId: string, region: string, opts?: { pushUrl?: boolean }) => {
      setLoading(true);
      setError(null);
      setLastQuery({ riotId, region });
      try {
        const res = await fetchDashboard(riotId, region);
        setData(res);
        setCooldownUntil(Date.now() + REFRESH_COOLDOWN_MS);
        setNow(Date.now());
        if (syncUrl && opts?.pushUrl !== false) {
          router.push(buildSummonerPath(region, res.meta.riotId));
        }
      } catch (err) {
        setData(null);
        setError(friendlyApiError(err));
      } finally {
        setLoading(false);
      }
    },
    [router, syncUrl],
  );

  useEffect(() => {
    if (!autoLoad || !initialRiotId || !initialRegion) return;
    void onSearch(initialRiotId, initialRegion, { pushUrl: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once for deep link / default
  }, [autoLoad, initialRiotId, initialRegion]);

  const profileKey = data?.meta.puuid ?? "";
  useEffect(() => {
    setHistoryView("partidas");
  }, [profileKey]);

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  const cooling = cooldownUntil > now;
  const coolLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  function refresh() {
    if (!lastQuery || cooling || loading) return;
    setNow(Date.now());
    void onSearch(lastQuery.riotId, lastQuery.region, { pushUrl: false });
  }

  return (
    <div className="min-h-[70vh]">
      <AppHeader>
        <DashboardSearch
          onSearch={(id, region) => onSearch(id, region)}
          loading={loading}
          compact
          initialRiotId={lastQuery?.riotId ?? initialRiotId}
          initialRegion={lastQuery?.region ?? initialRegion}
        />
      </AppHeader>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {!data && !loading && !error && (
          <div className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
            <p className="text-lg font-semibold text-[var(--text)]">
              Busca un Riot ID para empezar
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
              Ejemplo: {DEFAULT_RIOT_ID} en LAN. Si no hay API, usamos datos demo.
            </p>
            <div className="mx-auto mt-6 max-w-xl">
              <DashboardSearch
                onSearch={(id, region) => onSearch(id, region)}
                loading={loading}
                showDemos={showDemos}
                initialRiotId={initialRiotId}
                initialRegion={initialRegion}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-md border border-[var(--bad)]/40 bg-[var(--bad)]/5 px-4 py-3"
          >
            <p className="font-semibold text-[var(--text)]">{error.title}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{error.detail}</p>
          </div>
        )}

        {loading && <DashboardSkeleton />}

        {!loading && data && (
          <div className="space-y-6">
            <PlayerStrip
              data={data}
              onRefresh={refresh}
              cooling={cooling}
              coolLeft={coolLeft}
              loading={loading}
              onOpenProfile={(riotId, region) => onSearch(riotId, region)}
            />

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="min-w-0 space-y-4">
                <nav
                  className="flex gap-1 overflow-x-auto border-b border-[var(--border)]"
                  aria-label="Módulos"
                >
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={tab === t.id}
                      onClick={() => setTab(t.id)}
                      className={`shrink-0 border-b-2 px-3 py-2 text-sm transition ${
                        tab === t.id
                          ? "border-[var(--accent)] font-medium text-[var(--text)]"
                          : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </nav>

                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                  {tab === "historial" && (
                    <HistorySection
                      key={data.meta.puuid}
                      matches={data.matchHistory ?? []}
                      teammates={data.teammates ?? []}
                      view={historyView}
                      onViewChange={setHistoryView}
                    />
                  )}
                  {tab === "pool" && <PoolTable pool={data.pool} />}
                  {tab === "tilt" && <TiltSection tilt={data.tilt} />}
                  {tab === "challenges" && (
                    <ChallengesSection challenges={data.challenges} />
                  )}
                  {tab === "patch" && (
                    <PatchSection patch={data.patchImpact} />
                  )}
                </div>
              </div>

              <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
                <TeammatesCard
                  teammates={data.teammates ?? []}
                  onShowAll={() => {
                    setTab("historial");
                    setHistoryView("companeros");
                  }}
                />
                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    Regla de paro de tilt
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text)]">
                    {data.tilt.stopRule}
                  </p>
                  <p className="mt-3 text-xs text-[var(--muted)]">
                    Estado:{" "}
                    <span className="text-[var(--text)]">
                      {tiltLabel(data.tilt.tilt.indicator)}
                    </span>{" "}
                    · puntaje{" "}
                    <span className="tabular">{data.tilt.tilt.score}</span>
                  </p>
                </div>
                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    Impacto del parche
                  </p>
                  <p className="mt-2 text-base font-semibold text-[var(--text)]">
                    {verdictLabel(data.patchImpact.verdict)}
                  </p>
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
