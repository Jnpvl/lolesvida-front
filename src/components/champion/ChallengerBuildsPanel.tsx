"use client";

import { useState } from "react";
import { AssetIcon } from "@/components/AssetIcon";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import type { SkillLetter } from "@/lib/champion-detail";
import { itemIconUrl } from "@/lib/ddragon";
import type { ChallengerBuild, BuildsPayload } from "@/lib/builds-types";
import { wrTextClass } from "@/lib/stats";

const REGIONS = [
  { value: "kr", label: "KR" },
  { value: "la1", label: "LAN" },
  { value: "na1", label: "NA" },
  { value: "euw1", label: "EUW" },
  { value: "br1", label: "BR" },
  { value: "la2", label: "LAS" },
];

function SkillCell({ letter }: { letter: SkillLetter }) {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[var(--border)] text-[10px] font-semibold text-[var(--text)]">
      {letter}
    </span>
  );
}

function BuildCard({ build, index }: { build: ChallengerBuild; index: number }) {
  const items = [build.boots, ...build.core].filter((id) => id > 0);
  return (
    <article className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-3">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium text-[var(--text)]">
          Build {index + 1}
        </h3>
        <p className="tabular text-xs text-[var(--muted)]">
          {build.games} partidas ·{" "}
          <span className={wrTextClass(build.winrate)}>
            {build.winrate.toFixed(1)}% WR
          </span>
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--muted)]">
            Iniciales
          </p>
          <div className="flex flex-wrap gap-1">
            {build.starters.map((id, i) => (
              <AssetIcon key={`${id}-${i}`} src={itemIconUrl(id)} alt="" size={28} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--muted)]">
            Botas + núcleo
          </p>
          <div className="flex flex-wrap gap-1">
            {items.map((id, i) => (
              <AssetIcon key={`${id}-${i}`} src={itemIconUrl(id)} alt="" size={28} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {build.summonerIcons.map((src, i) => (
          <AssetIcon key={`${src}-${i}`} src={src} alt={build.spells[i]} size={24} />
        ))}
        {build.keystone.iconUrl ? (
          <AssetIcon src={build.keystone.iconUrl} alt={build.keystone.name} size={24} />
        ) : null}
        <span className="text-xs text-[var(--muted)]">
          {build.primaryTree}
          {build.secondaryTree ? ` / ${build.secondaryTree}` : ""}
        </span>
      </div>
      {build.skillOrder.length > 0 ? (
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--muted)]">
            Habilidades · {build.skillPriority}
          </p>
          <div className="flex flex-wrap gap-1">
            {build.skillOrder.map((letter, i) => (
              <SkillCell key={`${letter}-${i}`} letter={letter} />
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}

export function ChallengerBuildsPanel({ slug }: { slug: string }) {
  const [region, setRegion] = useState("kr");
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<BuildsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ region });
      const res = await fetch(
        `/api/builds/${encodeURIComponent(slug)}?${params.toString()}`,
        { cache: "no-store" },
      );
      if (res.status === 429) {
        const retry = res.headers.get("Retry-After");
        setError(
          retry
            ? `Límite de Riot. Reintenta en ~${retry}s.`
            : "Límite de Riot. Espera un momento.",
        );
        return;
      }
      if (!res.ok) {
        setError("No se pudieron cargar las builds. El catálogo base sigue disponible.");
        return;
      }
      const data = (await res.json()) as BuildsPayload;
      setPayload(data);
    } catch {
      setError("No se pudieron cargar las builds. El catálogo base sigue disponible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Builds de Retadores
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Top 10 Challenger · partidas recientes · default KR
          </p>
        </div>
        <label className="text-xs text-[var(--muted)]">
          Región
          <select
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="mt-1 block rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            {REGIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => void search()}
          disabled={loading}
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Buscando…" : "Buscar builds"}
        </button>
      </div>

      {loading ? (
        <p className="mt-4 text-sm text-[var(--muted)]" role="status">
          Consultando partidas de Retadores…
        </p>
      ) : null}

      {error ? (
        <p className="mt-4 text-sm text-[var(--bad)]" role="alert">
          {error}
        </p>
      ) : null}

      {payload ? (
        <div className="mt-4 space-y-3">
          <DataSourceBadge usingMockData={payload.usingMockData} />
          {payload.notice ? (
            <p className="text-sm text-[var(--muted)]">{payload.notice}</p>
          ) : null}
          {payload.sampledGames > 0 ? (
            <p className="tabular text-xs text-[var(--muted)]">
              Muestra: {payload.sampledGames} participaciones
            </p>
          ) : null}
          {payload.builds.length > 0 ? (
            <div className="grid gap-3 lg:grid-cols-3">
              {payload.builds.map((build, index) => (
                <BuildCard
                  key={`${build.boots}-${build.core.join("-")}-${index}`}
                  build={build}
                  index={index}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
