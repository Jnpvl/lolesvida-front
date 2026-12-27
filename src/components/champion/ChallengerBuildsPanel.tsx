"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AssetIcon } from "@/components/AssetIcon";
import { ErrorNotice } from "@/components/ErrorNotice";
import { RegionSelect } from "@/components/RegionSelect";
import { SampleNote } from "@/components/SampleNote";
import { friendlyApiError, getJson, type FriendlyError } from "@/lib/api";
import type {
  BuildItem,
  BuildRune,
  BuildsPayload,
  ChallengerBuild,
} from "@/lib/builds-types";
import { championPath } from "@/lib/champion-path";
import {
  championIconUrl,
  itemIconUrl,
  spellIconUrl,
  spellName,
} from "@/lib/ddragon";

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 text-[11px] uppercase tracking-wide text-[var(--muted)]">
      {children}
    </p>
  );
}

function Items({ label, items }: { label: string; items: BuildItem[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1">
        {items.map((item, index) => (
          <AssetIcon
            key={index}
            src={itemIconUrl(item.id)}
            alt={item.name}
            size={28}
          />
        ))}
      </div>
    </div>
  );
}

function Runes({ label, runes }: { label: string; runes: BuildRune[] }) {
  if (runes.length === 0) return null;
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1">
        {runes.map((rune) => (
          <AssetIcon
            key={rune.name}
            src={rune.iconUrl}
            alt={rune.name}
            size={24}
          />
        ))}
      </div>
    </div>
  );
}

function BuildCard({ build, index }: { build: ChallengerBuild; index: number }) {
  return (
    <article className="space-y-3 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium text-[var(--text)]">
          Build {index + 1}
        </h3>
        <p className="tabular text-xs text-[var(--muted)]">
          {build.wins}V–{build.games - build.wins}D
        </p>
      </div>
      <Items label="Iniciales" items={build.starters} />
      <Items
        label="Objetos al final de la partida"
        items={[...(build.boots ? [build.boots] : []), ...build.items]}
      />
      <Runes
        label={`Runas · ${build.primaryTree}`}
        runes={[...(build.keystone ? [build.keystone] : []), ...build.primaryRunes]}
      />
      <Runes
        label={`Secundarias · ${build.secondaryTree}`}
        runes={build.secondaryRunes}
      />
      <div>
        <Label>Hechizos</Label>
        <div className="flex gap-1">
          {build.spells.map((spell, spellIndex) => (
            <AssetIcon
              key={spellIndex}
              src={spell ? spellIconUrl(spell) : null}
              alt={spellName(spell)}
              size={24}
            />
          ))}
        </div>
      </div>
      {build.skillOrder.length > 0 && (
        <div>
          <Label>Habilidades · {build.skillPriority}</Label>
          <ol className="flex flex-wrap gap-1">
            {build.skillOrder.map((letter, step) => (
              <li
                key={step}
                className="inline-flex h-6 w-6 items-center justify-center rounded bg-[var(--border)] text-[10px] font-semibold text-[var(--text)]"
              >
                {letter}
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  );
}

function Matchups({ payload }: { payload: BuildsPayload }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-[var(--text)]">
        Enfrentamientos en línea
      </h3>
      {payload.matchups.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Sin datos suficientes: ningún rival se repite en la muestra.
        </p>
      ) : (
        <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {payload.matchups.map((row) => (
            <li key={row.championKey}>
              <Link
                href={championPath(row.championKey)}
                prefetch={false}
                className="flex min-h-10 items-center gap-2 rounded-md px-1 hover:bg-[var(--bg)]"
              >
                <AssetIcon src={championIconUrl(row.championKey)} size={28} />
                <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">
                  {row.championName}
                </span>
                <span className="tabular text-sm text-[var(--muted)]">
                  {row.wins}V–{row.games - row.wins}D
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Props = { championKey: string; championName: string };

export function ChallengerBuildsPanel({ championKey, championName }: Props) {
  const [region, setRegion] = useState("kr");
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<BuildsPayload | null>(null);
  const [error, setError] = useState<FriendlyError | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function search() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(null);
    setPayload(null);
    try {
      const data = await getJson<BuildsPayload>(
        `/api/builds/${encodeURIComponent(championKey)}`,
        { region },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setPayload(data);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(friendlyApiError(err));
    }
    setLoading(false);
  }

  return (
    <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            Builds y enfrentamientos en Retador
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Cómo juegan {championName} los mejores 10 jugadores de la región en
            sus partidas recientes.
          </p>
        </div>
        <RegionSelect
          value={region}
          onChange={setRegion}
          label="Región de la muestra"
        />
        <button
          type="button"
          onClick={() => void search()}
          disabled={loading}
          className="h-10 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-solid-hover)] disabled:opacity-60"
        >
          {loading ? "Buscando…" : "Buscar builds"}
        </button>
      </div>

      {loading && (
        <p className="mt-4 text-sm text-[var(--muted)]" role="status">
          Consultando partidas de Retador…
        </p>
      )}
      {error && (
        <ErrorNotice error={error} onRetry={() => void search()} className="mt-4" />
      )}

      {payload && (
        <div className="mt-4 space-y-4">
          <SampleNote sample={payload.sample} />
          {payload.games === 0 ? (
            <p className="text-sm text-[var(--text)]">
              Sin datos suficientes: nadie jugó {payload.championName} en esta
              muestra
              {payload.bans > 0 && ` (baneado en ${payload.bans} partidas)`}.
            </p>
          ) : (
            <>
              <p className="tabular text-sm text-[var(--text)]">
                {payload.games} {payload.games === 1 ? "partida" : "partidas"} ·{" "}
                {payload.wins}V–{payload.games - payload.wins}D · baneado en{" "}
                {payload.bans} de {payload.sample.matches}
              </p>
              <div className="grid gap-3 lg:grid-cols-3">
                {payload.builds.map((build, index) => (
                  <BuildCard key={index} build={build} index={index} />
                ))}
              </div>
              <Matchups payload={payload} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
