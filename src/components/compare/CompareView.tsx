"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { EmptyNotice, ErrorNotice } from "@/components/ErrorNotice";
import { RegionSelect } from "@/components/RegionSelect";
import { friendlyApiError, getJson, type FriendlyError } from "@/lib/api";
import { championPath } from "@/lib/champion-path";
import type {
  CompareMetricKey,
  CompareResult,
  CompareSide,
} from "@/lib/compare";
import { regionLabel } from "@/lib/regions";
import { wrTextClass } from "@/lib/stats";
import { isRiotId } from "@/lib/summoner-url";

type Comparison = CompareResult & { partial: boolean };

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
        <RegionSelect
          label={`Región ${label}`}
          value={value.region}
          onChange={(region) => onChange({ ...value, region })}
        />
        <input
          type="text"
          aria-label={`Riot ID ${label}`}
          value={value.riotId}
          onChange={(event) =>
            onChange({ ...value, riotId: event.target.value })
          }
          placeholder="Nombre#TAG"
          autoComplete="off"
          spellCheck={false}
          required
          className="h-10 min-w-0 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)] sm:flex-1"
        />
      </div>
    </fieldset>
  );
}

function metricBar(aValue: number, bValue: number, leader: "a" | "b" | "tie") {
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
            leader === "a"
              ? "font-medium text-[var(--accent)]"
              : "text-[var(--text)]"
          }`}
        >
          {aText}
          {leader === "a" ? " · lidera" : ""}
        </span>
        <span className="uppercase tracking-wide">{label}</span>
        <span
          className={`tabular ${
            leader === "b"
              ? "font-medium text-[var(--accent)]"
              : "text-[var(--text)]"
          }`}
        >
          {leader === "b" ? "lidera · " : ""}
          {bText}
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className={`h-full ${leader === "a" ? "bg-[var(--accent)]" : "bg-[var(--muted)]"}`}
          style={{ width: `${(bar.aPct / (bar.aPct + bar.bPct)) * 100}%` }}
        />
        <div
          className={`h-full ${leader === "b" ? "bg-[var(--accent)]" : "bg-[var(--muted)]/60"}`}
          style={{ width: `${(bar.bPct / (bar.aPct + bar.bPct)) * 100}%` }}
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
          {regionLabel(side.region)}{" "}
          {side.summonerLevel !== null && ` · Nv. ${side.summonerLevel}`}
          {` · ${side.games} partidas`}
        </p>
      </div>
    </div>
  );
}

function TopChamps({ side, other }: { side: CompareSide; other: CompareSide }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[side, other].map((player) => (
        <div key={`${player.riotId}-${player.region}`} className="min-w-0">
          <p className="mb-2 truncate text-xs text-[var(--muted)]">
            Top 3 campeones · {player.riotId}
          </p>
          {player.topChamps.length === 0 && (
            <p className="text-sm text-[var(--muted)]">
              Sin partidas recientes.
            </p>
          )}
          <ul className="space-y-1.5">
            {player.topChamps.map((champ) => (
              <li key={champ.championKey}>
                <Link
                  href={championPath(champ.championKey)}
                  prefetch={false}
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
  const [a, setA] = useState<PickerState>({ riotId: "", region: "la1" });
  const [b, setB] = useState<PickerState>({ riotId: "", region: "la1" });
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<FriendlyError | null>(null);
  const [result, setResult] = useState<Comparison | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function runCompare() {
    if (!isRiotId(a.riotId) || !isRiotId(b.riotId)) {
      setHint("Usa el formato Nombre#TAG en ambos lados");
      return;
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setHint(null);
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const next = await getJson<Comparison>(
        "/api/compare",
        {
          aRiotId: a.riotId.trim(),
          aRegion: a.region,
          bRiotId: b.riotId.trim(),
          bRegion: b.region,
        },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setResult(next);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(friendlyApiError(err));
    }
    setLoading(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void runCompare();
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Comparar 1v1
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Dos invocadores lado a lado con sus últimas 20 partidas de Solo/Duo,
            Flex y ARAM
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row">
            <Picker label="Invocador A" value={a} onChange={setA} />
            <Picker label="Invocador B" value={b} onChange={setB} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
          >
            {loading ? "Comparando…" : "Comparar"}
          </button>
          {hint && (
            <p className="text-sm text-[var(--bad)]" role="alert">
              {hint}
            </p>
          )}
        </form>

        <div className="mt-8">
          {loading && (
            <p role="status" className="text-sm text-[var(--muted)]">
              Consultando a Riot…
            </p>
          )}
          {error && (
            <ErrorNotice error={error} onRetry={() => void runCompare()} />
          )}
          {!loading && !error && !result && (
            <EmptyNotice>Escribe dos Riot ID para compararlos.</EmptyNotice>
          )}
          {result && <Results result={result} />}
        </div>
      </main>
    </div>
  );
}

function Results({ result }: { result: Comparison }) {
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
      aText: result.a.games > 0 ? `${result.a.winrate.toFixed(1)}%` : "—",
      bText: result.b.games > 0 ? `${result.b.winrate.toFixed(1)}%` : "—",
      aValue: result.a.winrate,
      bValue: result.b.winrate,
    },
    {
      key: "kda",
      label: "KDA",
      aText: result.a.games > 0 ? result.a.avgKda.toFixed(2) : "—",
      bText: result.b.games > 0 ? result.b.avgKda.toFixed(2) : "—",
      aValue: result.a.avgKda,
      bValue: result.b.avgKda,
    },
    {
      key: "cs",
      label: "CS/min",
      aText: result.a.games > 0 ? result.a.csPerMin.toFixed(1) : "—",
      bText: result.b.games > 0 ? result.b.csPerMin.toFixed(1) : "—",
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
    <section className="space-y-5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-5">
      {result.partial && (
        <p role="status" className="text-sm text-[var(--warn)]">
          Riot no entregó todas las partidas. Vuelve a comparar en un par de
          minutos para completarlas.
        </p>
      )}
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
  );
}
