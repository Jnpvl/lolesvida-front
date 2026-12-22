"use client";

import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { TierBadge } from "@/components/TierBadge";
import {
  getChampionDetail,
  getPersonalChampStats,
  type ChampionDetail,
  type PersonalChampStats,
  type SkillLetter,
} from "@/lib/champion-detail";
import { championPath } from "@/lib/champion-path";
import { itemIconUrl, PATCH_DISPLAY } from "@/lib/ddragon";
import { wrTextClass } from "@/lib/stats";
import { ChallengerBuildsPanel } from "./ChallengerBuildsPanel";

function ItemRow({
  label,
  ids,
}: {
  label: string;
  ids: number[];
}) {
  return (
    <div>
      <p className="mb-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">
        {label}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {ids.map((id, index) => (
          <AssetIcon
            key={`${id}-${index}`}
            src={itemIconUrl(id)}
            alt=""
            size={32}
          />
        ))}
      </div>
    </div>
  );
}

function SkillCell({ letter }: { letter: SkillLetter }) {
  const tone =
    letter === "R"
      ? "bg-[var(--accent)]/15 text-[var(--accent)]"
      : letter === "Q"
        ? "bg-[var(--good)]/10 text-[var(--good)]"
        : letter === "W"
          ? "bg-[var(--warn)]/10 text-[var(--warn)]"
          : "bg-[var(--border)] text-[var(--muted)]";
  return (
    <span
      className={`inline-flex h-7 w-7 items-center justify-center rounded text-xs font-semibold ${tone}`}
    >
      {letter}
    </span>
  );
}

function MatchupList({
  title,
  rows,
}: {
  title: string;
  rows: ChampionDetail["strongAgainst"];
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-medium text-[var(--text)]">{title}</h3>
      <ul className="space-y-2">
        {rows.map((row) => (
          <li key={row.championKey}>
            <Link
              href={championPath(row.championKey)}
              className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-[var(--bg)]"
            >
              <AssetIcon src={row.iconUrl} alt="" size={28} />
              <span className="min-w-0 flex-1 truncate text-sm text-[var(--text)]">
                {row.championName}
              </span>
              <span
                className={`tabular text-sm ${
                  row.advantage >= 0 ? "text-[var(--good)]" : "text-[var(--bad)]"
                }`}
              >
                {row.advantage > 0 ? "+" : ""}
                {row.advantage.toFixed(1)}%
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PersonalBlock({
  name,
  stats,
}: {
  name: string;
  stats: PersonalChampStats;
}) {
  return (
    <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
      <h2 className="text-sm font-semibold text-[var(--text)]">
        Tu rendimiento con {name}
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            Partidas
          </dt>
          <dd className="tabular text-sm text-[var(--text)]">{stats.games}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            WR
          </dt>
          <dd className={`tabular text-sm ${wrTextClass(stats.winrate)}`}>
            {stats.winrate.toFixed(1)}%
          </dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            KDA
          </dt>
          <dd className="tabular text-sm text-[var(--text)]">{stats.kda}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase tracking-wide text-[var(--muted)]">
            Pool
          </dt>
          <dd className="text-sm text-[var(--text)]">{stats.label}</dd>
        </div>
      </dl>
    </section>
  );
}

export function ChampionDetailView({
  championKey,
}: {
  championKey: string;
}) {
  const detail = getChampionDetail(championKey);
  const personal = getPersonalChampStats(championKey);

  if (!detail) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="text-sm text-[var(--muted)]">Campeón no encontrado.</p>
          <Link
            href="/meta"
            className="mt-3 inline-block text-sm text-[var(--accent)] hover:underline"
          >
            Volver al meta
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-start gap-4">
          <AssetIcon src={detail.iconUrl} alt="" size={64} rounded="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
                {detail.championName}
              </h1>
              <TierBadge tier={detail.tier} />
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {detail.role} · {detail.queue} · Parche {PATCH_DISPLAY}
            </p>
            <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <div>
                <dt className="inline text-[var(--muted)]">WR </dt>
                <dd className={`inline tabular ${wrTextClass(detail.winrate)}`}>
                  {detail.winrate.toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="inline text-[var(--muted)]">Pick </dt>
                <dd className="inline tabular text-[var(--text)]">
                  {detail.pickrate.toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="inline text-[var(--muted)]">Ban </dt>
                <dd className="inline tabular text-[var(--text)]">
                  {detail.banrate.toFixed(1)}%
                </dd>
              </div>
            </dl>
          </div>
          <Link
            href="/meta"
            className="text-sm text-[var(--accent)] hover:underline"
          >
            ← Meta
          </Link>
        </div>

        {personal ? (
          <PersonalBlock name={detail.championName} stats={personal} />
        ) : null}

        <ChallengerBuildsPanel slug={detail.championKey} />

        <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">
            Build recomendada
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <ItemRow label="Iniciales" ids={detail.build.starters} />
            <ItemRow
              label="Botas + núcleo"
              ids={[detail.build.boots, ...detail.build.core]}
            />
            <ItemRow label="Situacionales" ids={detail.build.situational} />
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">
                Hechizos
              </p>
              <div className="flex gap-1.5">
                {detail.summonerIcons.map((src, index) => (
                  <AssetIcon
                    key={detail.summoners[index]}
                    src={src}
                    alt={detail.summoners[index]}
                    size={32}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--text)]">
              Orden de habilidades
            </h2>
            <p className="text-sm text-[var(--muted)]">{detail.skillPriority}</p>
          </div>
          <div className="scroll-quiet flex gap-1 pb-1">
            {detail.skillOrder.map((letter, index) => (
              <div key={`${letter}-${index}`} className="shrink-0 text-center">
                <SkillCell letter={letter} />
                <p className="mt-1 text-[10px] tabular text-[var(--muted)]">
                  {index + 1}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">Runas</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">
                Primaria · {detail.primaryTree}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-md border border-[var(--accent)]/30 px-2 py-1.5">
                  <AssetIcon
                    src={detail.keystone.iconUrl}
                    alt=""
                    size={36}
                  />
                  <span className="text-sm font-medium text-[var(--text)]">
                    {detail.keystone.name}
                  </span>
                </div>
                {detail.primaryRunes.map((rune) => (
                  <div
                    key={rune.name}
                    className="flex items-center gap-1.5"
                    title={rune.name}
                  >
                    <AssetIcon src={rune.iconUrl} alt={rune.name} size={28} />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">
                Secundaria · {detail.secondaryTree}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {detail.secondaryRunes.map((rune) => (
                  <div
                    key={rune.name}
                    className="flex items-center gap-1.5"
                    title={rune.name}
                  >
                    <AssetIcon src={rune.iconUrl} alt={rune.name} size={28} />
                    <span className="text-xs text-[var(--muted)]">
                      {rune.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:grid-cols-2">
          <MatchupList title="Fuerte contra" rows={detail.strongAgainst} />
          <MatchupList title="Débil contra" rows={detail.weakAgainst} />
        </section>
      </main>
    </div>
  );
}
