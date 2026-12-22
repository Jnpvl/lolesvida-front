"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { championPath } from "@/lib/champion-path";
import {
  buildCompare,
  COMPARE_QUICK_PAIRS,
  type CompareMetricKey,
  type CompareResult,
  type CompareSide,
} from "@/lib/compare";
import {
  DEFAULT_REGION,
  DEFAULT_RIOT_ID,
} from "@/lib/mock-dashboard";
import { SEARCH_REGIONS, regionLabel } from "@/lib/regions";
import { wrTextClass } from "@/lib/stats";

type PickerState = {
  riotId: string;
  region: string;
};

function Picker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: PickerState;
  onChange: (next: PickerState) => void;
}) {
  return (
    <fieldset className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-3">
      <legend className="px-1 text-[11px] uppercase tracking-wide text-[var(--muted)]">
        {label}
      </legend>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
        <select
          aria-label={`Región ${label}`}
          value={value.region}
          onChange={(event) =>
            onChange({ ...value, region: event.target.value })
          }
          className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
        >
          {SEARCH_REGIONS.map((region) => (
            <option key={region.value} value={region.value}>
              {region.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          aria-label={`Riot ID ${label}`}
          value={value.riotId}
          onChange={(event) =>
            onChange({ ...value, riotId: event.target.value })
          }
          placeholder="Nombre#TAG"
          className="min-w-0 flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
        />
      </div>
    </fieldset>
  );
}

function metricBar(
  aValue: number,
  bValue: number,
  leader: "a" | "b" | "tie",
) {
  const total = Math.max(Math.abs(aValue) + Math.abs(bValue), 0.01);
  const aPct = Math.max(8, (Math.abs(aValue) / total) * 100);
  const bPct = Math.max(8, (Math.abs(bValue) / total) * 100);
  return { aPct, bPct, leader };
}

function MetricRow({
  label,
  aText,
  bText,
  aValue,
  bValue,
  leader,
}: {
  label: string;
  aText: string;
  bText: string;
  aValue: number;
  bValue: number;
  leader: "a" | "b" | "tie";
}) {
  const bar = metricBar(aValue, bValue, leader);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span
          className={`tabular ${
            leader === "a" ? "font-medium text-[var(--accent)]" : "text-[var(--text)]"
          }`}
        >
          {aText}
          {leader === "a" ? " · lidera" : ""}
        </span>
        <span className="uppercase tracking-wide">{label}</span>
        <span
          className={`tabular ${
            leader === "b" ? "font-medium text-[var(--accent)]" : "text-[var(--text)]"
          }`}
        >
          {leader === "b" ? "lidera · " : ""}
          {bText}
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className={`h-full ${leader === "a" ? "bg-[var(--accent)]" : "bg-[var(--muted)]"}`}
          style={{ width: `${bar.aPct / (bar.aPct + bar.bPct) * 100}%` }}
        />
        <div
          className={`h-full ${leader === "b" ? "bg-[var(--accent)]" : "bg-[var(--muted)]/60"}`}
          style={{ width: `${bar.bPct / (bar.aPct + bar.bPct) * 100}%` }}
        />
      </div>
    </div>
  );
}

function SideHeader({ side }: { side: CompareSide }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <AssetIcon src={side.profileIconUrl} alt="" size={36} rounded="md" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[var(--text)]">
          {side.riotId}
        </p>
        <p className="text-[11px] text-[var(--muted)]">
          {regionLabel(side.region)} · Nv. {side.summonerLevel}
        </p>
      </div>
    </div>
  );
}

function TopChamps({ side, other }: { side: CompareSide; other: CompareSide }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[side, other].map((player) => (
        <div key={`${player.riotId}-${player.region}`}>
          <p className="mb-2 truncate text-xs text-[var(--muted)]">
            Top 3 campeones · {player.riotId}
          </p>
          <ul className="space-y-1.5">
            {player.topChamps.map((champ) => (
              <li key={champ.championKey}>
                <Link
                  href={championPath(champ.championKey)}
                  className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-[var(--bg)]"
                >
                  <AssetIcon src={champ.iconUrl} alt="" size={24} />
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">
                    {champ.championName}
                  </span>
                  <span className="tabular text-xs text-[var(--muted)]">
                    {champ.games} ·{" "}
                    <span className={wrTextClass(champ.winrate)}>
                      {champ.winrate.toFixed(0)}%
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function CompareView() {
  const [a, setA] = useState<PickerState>({
    riotId: DEFAULT_RIOT_ID,
    region: DEFAULT_REGION,
  });
  const [b, setB] = useState<PickerState>({
    riotId: "Faker#KR1",
    region: "kr",
  });
  const [active, setActive] = useState<PickerState[]>([
    { riotId: DEFAULT_RIOT_ID, region: DEFAULT_REGION },
    { riotId: "Faker#KR1", region: "kr" },
  ]);
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(true);
  const [result, setResult] = useState<CompareResult>(() =>
    buildCompare(
      DEFAULT_RIOT_ID,
      DEFAULT_REGION,
      "Faker#KR1",
      "kr",
    ),
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      aRiotId: active[0].riotId,
      aRegion: active[0].region,
      bRiotId: active[1].riotId,
      bRegion: active[1].region,
    });
    fetch(`/api/compare?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("compare");
        return (await res.json()) as CompareResult & { usingMockData?: boolean };
      })
      .then((payload) => {
        if (cancelled) return;
        setResult(payload);
        setUsingMockData(Boolean(payload.usingMockData));
      })
      .catch(() => {
        if (cancelled) return;
        setResult(
          buildCompare(
            active[0].riotId,
            active[0].region,
            active[1].riotId,
            active[1].region,
          ),
        );
        setUsingMockData(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [active]);

  function runCompare(nextA: PickerState, nextB: PickerState) {
    const idA = nextA.riotId.trim();
    const idB = nextB.riotId.trim();
    if (!idA.includes("#") || !idB.includes("#")) {
      setHint("Usa el formato Nombre#TAG en ambos lados");
      return;
    }
    setHint(null);
    setActive([
      { riotId: idA, region: nextA.region },
      { riotId: idB, region: nextB.region },
    ]);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    runCompare(a, b);
  }

  const metrics: Array<{
    key: CompareMetricKey;
    label: string;
    aText: string;
    bText: string;
    aValue: number;
    bValue: number;
  }> = [
    {
      key: "rank",
      label: "Rango",
      aText: result.a.rankLabel,
      bText: result.b.rankLabel,
      aValue: Math.max(result.a.rankScore, 0),
      bValue: Math.max(result.b.rankScore, 0),
    },
    {
      key: "winrate",
      label: "WR%",
      aText: `${result.a.winrate.toFixed(1)}%`,
      bText: `${result.b.winrate.toFixed(1)}%`,
      aValue: result.a.winrate,
      bValue: result.b.winrate,
    },
    {
      key: "kda",
      label: "KDA",
      aText: result.a.avgKda.toFixed(2),
      bText: result.b.avgKda.toFixed(2),
      aValue: result.a.avgKda,
      bValue: result.b.avgKda,
    },
    {
      key: "cs",
      label: "CS/min",
      aText: result.a.csPerMin.toFixed(1),
      bText: result.b.csPerMin.toFixed(1),
      aValue: result.a.csPerMin,
      bValue: result.b.csPerMin,
    },
    {
      key: "streak",
      label: "Racha",
      aText: result.a.streakLabel,
      bText: result.b.streakLabel,
      aValue: Math.abs(result.a.streakScore) || 0.5,
      bValue: Math.abs(result.b.streakScore) || 0.5,
    },
  ];

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Comparar 1v1
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Dos invocadores lado a lado
          </p>
          <div className="mt-2">
            <DataSourceBadge usingMockData={usingMockData} />
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row">
            <Picker label="Invocador A" value={a} onChange={setA} />
            <Picker label="Invocador B" value={b} onChange={setB} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Comparar
            </button>
            {COMPARE_QUICK_PAIRS.map((pair) => (
              <button
                key={pair.label}
                type="button"
                onClick={() => {
                  const nextA = {
                    riotId: pair.aRiotId,
                    region: pair.aRegion,
                  };
                  const nextB = {
                    riotId: pair.bRiotId,
                    region: pair.bRegion,
                  };
                  setA(nextA);
                  setB(nextB);
                  runCompare(nextA, nextB);
                }}
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-xs text-[var(--muted)] hover:text-[var(--text)]"
              >
                {pair.label}
              </button>
            ))}
          </div>
          {hint ? (
            <p className="text-sm text-[var(--bad)]" role="alert">
              {hint}
            </p>
          ) : null}
        </form>

        {loading ? (
          <p className="mt-8 text-sm text-[var(--muted)]">Comparando…</p>
        ) : null}

        <section className="mt-8 space-y-5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <SideHeader side={result.a} />
            <p className="text-center text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              vs
            </p>
            <div className="sm:justify-self-end">
              <SideHeader side={result.b} />
            </div>
          </div>

          <div className="space-y-4">
            {metrics.map((metric) => (
              <MetricRow
                key={metric.key}
                label={metric.label}
                aText={metric.aText}
                bText={metric.bText}
                aValue={metric.aValue}
                bValue={metric.bValue}
                leader={result.leaders[metric.key]}
              />
            ))}
          </div>

          <div className="border-t border-[var(--border)] pt-4">
            <TopChamps side={result.a} other={result.b} />
          </div>
        </section>
      </main>
    </div>
  );
}
