"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AssetIcon } from "@/components/AssetIcon";
import { RiotLink } from "@/components/RiotLink";
import { WinLossBar } from "@/components/WinLossBar";
import { TeammatesList } from "@/components/sections/TeammatesSection";
import {
  championIconUrl,
  itemIconUrl,
  spellIconUrl,
} from "@/lib/ddragon";
import type {
  FrequentTeammate,
  MatchHistoryMatch,
  MatchParticipant,
  MatchQueue,
} from "@/lib/history-types";
import {
  formatAgo,
  formatDamage,
  formatDuration,
  formatStreak,
  kdaRatio,
  summarizeMatches,
  wrTextClass,
} from "@/lib/stats";

type QueueFilter = "all" | MatchQueue;
export type HistoryView = "partidas" | "companeros";

const FILTERS: { id: QueueFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "Solo/Duo", label: "Solo/Duo" },
  { id: "Flex", label: "Flex" },
  { id: "ARAM", label: "ARAM" },
];

function ItemSlots({ items }: { items: number[] }) {
  const slots = [...items, 0, 0, 0, 0, 0, 0].slice(0, 6);
  return (
    <div className="flex gap-1" aria-label="Objetos">
      {slots.map((itemId, index) =>
        itemId > 0 ? (
          <AssetIcon
            key={`${itemId}-${index}`}
            src={itemIconUrl(itemId)}
            alt=""
            size={22}
          />
        ) : (
          <span
            key={`vacio-${index}`}
            aria-hidden
            className="inline-block h-[22px] w-[22px] shrink-0 rounded-sm border border-[var(--border)] bg-[var(--bg)]"
          />
        ),
      )}
    </div>
  );
}

function ScoreLine({ player }: { player: MatchParticipant }) {
  return (
    <div
      className={`grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-2 rounded-sm px-1.5 py-1 ${
        player.isSelf ? "bg-[var(--accent)]/10" : ""
      }`}
    >
      <AssetIcon
        src={championIconUrl(player.championKey)}
        alt={player.championName}
        size={28}
      />
      <div className="min-w-0">
        <RiotLink
          region={player.region}
          riotId={player.riotId}
          className={`block truncate text-sm hover:text-[var(--accent)] ${
            player.isSelf ? "font-medium text-[var(--text)]" : "text-[var(--text)]"
          }`}
        />
        <p className="text-[11px] text-[var(--muted)]">{player.championName}</p>
      </div>
      <p className="tabular text-right text-[11px] text-[var(--muted)]">
        <span className="text-[var(--text)]">
          {player.kills}/{player.deaths}/{player.assists}
        </span>
        <span className="mx-1">·</span>
        {player.cs} CS
        <span className="mx-1">·</span>
        {formatDamage(player.damage)}
      </p>
    </div>
  );
}

function Scoreboard({ match }: { match: MatchHistoryMatch }) {
  const blue = match.participants.filter((player) => player.teamId === 100);
  const red = match.participants.filter((player) => player.teamId === 200);
  const self = match.participants.find((player) => player.isSelf);
  const blueWon = self ? (self.teamId === 100) === match.win : match.win;

  return (
    <div className="grid gap-4 border-t border-[var(--border)] bg-[var(--bg)]/60 px-3 py-3 sm:grid-cols-2">
      <TeamColumn title="Equipo azul" won={blueWon} players={blue} />
      <TeamColumn title="Equipo rojo" won={!blueWon} players={red} />
    </div>
  );
}

function TeamColumn({
  title,
  won,
  players,
}: {
  title: string;
  won: boolean;
  players: MatchParticipant[];
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 flex items-baseline justify-between gap-2 text-[11px] uppercase tracking-wide text-[var(--muted)]">
        <span>{title}</span>
        <span className={won ? "text-[var(--good)]" : "text-[var(--bad)]"}>
          {won ? "Victoria" : "Derrota"}
        </span>
      </p>
      <div className="space-y-0.5">
        {players.map((player) => (
          <ScoreLine key={`${player.teamId}-${player.riotId}-${player.championKey}`} player={player} />
        ))}
      </div>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="shrink-0">
      <dt className="text-[10px] uppercase tracking-wide text-[var(--muted)]">{label}</dt>
      <dd className="whitespace-nowrap tabular text-sm text-[var(--text)]">{children}</dd>
    </div>
  );
}

function MatchRow({ match }: { match: MatchHistoryMatch }) {
  const [open, setOpen] = useState(false);
  const ratio = kdaRatio(match.kills, match.deaths, match.assists);
  const result = match.win ? "Victoria" : "Derrota";

  return (
    <li
      className="border-l-[3px]"
      style={{ borderLeftColor: match.win ? "var(--good)" : "var(--bad)" }}
    >
      <div className="flex gap-3 py-3 pl-3 pr-1">
        <AssetIcon
          src={championIconUrl(match.championKey)}
          alt={match.championName}
          size={40}
        />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <p className="text-sm font-medium text-[var(--text)]">{match.championName}</p>
            <p className={`text-xs ${match.win ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
              {result}
            </p>
            <p className="whitespace-nowrap text-[11px] text-[var(--muted)]">
              {match.queue} · {formatDuration(match.durationSeconds)} · {formatAgo(match.playedAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex shrink-0 flex-col gap-0.5">
              {match.spells.map((spell) => (
                <AssetIcon key={spell} src={spellIconUrl(spell)} alt="" size={16} />
              ))}
            </div>
            <dl className="flex flex-wrap items-end gap-x-4 gap-y-2">
              <Stat label="KDA">
                {match.kills}/{match.deaths}/{match.assists}
                <span className="ml-1.5 text-[var(--muted)]">{ratio.toFixed(2)}</span>
              </Stat>
              <Stat label="CS">
                {match.cs}
                <span className="ml-1.5 text-[var(--muted)]">{match.csPerMin.toFixed(1)}/min</span>
              </Stat>
              <Stat label="KP">{match.killParticipation}%</Stat>
              <Stat label="Daño">{formatDamage(match.damage)}</Stat>
            </dl>
            <ItemSlots items={match.items} />
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              className="shrink-0 whitespace-nowrap text-xs font-medium text-[var(--accent)] hover:underline"
            >
              {open ? "Ocultar" : "Ver detalle"}
            </button>
          </div>
        </div>
      </div>
      {open && <Scoreboard match={match} />}
    </li>
  );
}

export function HistorySection({
  matches,
  teammates,
  view,
  onViewChange,
}: {
  matches: MatchHistoryMatch[];
  teammates: FrequentTeammate[];
  view: HistoryView;
  onViewChange: (view: HistoryView) => void;
}) {
  const [queue, setQueue] = useState<QueueFilter>("all");
  const visible = useMemo(
    () => (queue === "all" ? matches : matches.filter((match) => match.queue === queue)),
    [matches, queue],
  );
  const summary = useMemo(() => summarizeMatches(visible), [visible]);
  const streakClass =
    summary.streak.count === 0
      ? "text-[var(--muted)]"
      : summary.streak.kind === "win"
        ? "text-[var(--good)]"
        : "text-[var(--bad)]";

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
          role="group"
          aria-label="Vista del historial"
        >
          <button
            type="button"
            aria-pressed={view === "partidas"}
            onClick={() => onViewChange("partidas")}
            className={`rounded px-3 py-1.5 text-sm transition ${
              view === "partidas"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Partidas
          </button>
          <button
            type="button"
            aria-pressed={view === "companeros"}
            onClick={() => onViewChange("companeros")}
            className={`rounded px-3 py-1.5 text-sm transition ${
              view === "companeros"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Compañeros
          </button>
        </div>

        {view === "partidas" && (
          <div
            className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
            role="group"
            aria-label="Filtro de cola"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={queue === filter.id}
                onClick={() => setQueue(filter.id)}
                className={`rounded px-3 py-1.5 text-sm transition ${
                  queue === filter.id
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === "companeros" ? (
        <TeammatesList teammates={teammates} />
      ) : (
        <>
          <div className="grid gap-4 border-b border-[var(--border)] pb-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-[var(--muted)]">
                Resultado
              </p>
              <p className="mt-1 tabular text-base font-medium">
                <span className="text-[var(--good)]">{summary.wins}V</span>
                <span className="text-[var(--muted)]"> – </span>
                <span className="text-[var(--bad)]">{summary.losses}D</span>
              </p>
              <p className={`tabular text-sm font-medium ${wrTextClass(summary.winrate)}`}>
                {summary.winrate.toFixed(1)}%
              </p>
              <WinLossBar
                wins={summary.wins}
                losses={summary.losses}
                showText={false}
                className="mt-1 max-w-[12rem]"
              />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-[var(--muted)]">
                KDA promedio
              </p>
              <p className="mt-1 tabular text-base font-medium text-[var(--text)]">
                {summary.avgKda.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-[var(--muted)]">
                CS/min promedio
              </p>
              <p className="mt-1 tabular text-base font-medium text-[var(--text)]">
                {summary.avgCsPerMin.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-[var(--muted)]">
                Racha reciente
              </p>
              <p className={`mt-1 text-base font-medium ${streakClass}`}>
                {formatStreak(summary.streak)}
              </p>
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="px-2 py-10 text-center text-sm text-[var(--muted)]">
              No hay partidas de esta cola.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {visible.map((match) => (
                <MatchRow key={match.matchId} match={match} />
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
