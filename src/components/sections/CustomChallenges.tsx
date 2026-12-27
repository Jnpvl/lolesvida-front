"use client";

import { FormEvent, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  canAddChallenge,
  challengeProgress,
  loadChallenges,
  METRICS,
  MIN_AVERAGE_GAMES,
  saveChallenges,
  type ChallengeMetric,
  type ChallengeWindow,
  type CustomChallenge,
  type CustomChallengeInput,
} from "@/lib/custom-challenges";
import type { MatchHistoryMatch, MatchQueue } from "@/lib/history-types";
import { ChallengeCard } from "./ChallengeCard";

const FIELD =
  "mt-1 h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]";
const SECONDARY =
  "min-h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)]";
const PRIMARY =
  "min-h-10 rounded-md bg-[var(--accent-solid)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-solid-hover)]";

const QUEUES: Array<MatchQueue | "all"> = ["all", "Solo/Duo", "Flex", "ARAM"];

const WINDOW_LABELS: Record<ChallengeWindow, string> = {
  created: "Desde que lo creé",
  "10": "Últimas 10 partidas",
  "20": "Últimas 20 partidas",
  "50": "Últimas 50 partidas",
};

const EMPTY: CustomChallengeInput = {
  name: "",
  metric: "wins",
  target: 5,
  queue: "all",
  championKey: "",
  window: "created",
};

type Props = {
  riotId: string;
  region: string;
  matches: MatchHistoryMatch[];
};

export function CustomChallenges({ riotId, region, matches }: Props) {
  const [challenges, setChallenges] = useState<CustomChallenge[]>([]);
  /** `new`, the id being edited, or null when the form is closed. */
  const [editing, setEditing] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    setChallenges(loadChallenges(riotId, region));
    setEditing(null);
  }, [riotId, region]);

  const champions = useMemo(() => {
    const names = new Map(
      matches.map((match) => [match.championKey, match.championName]),
    );
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1], "es"));
  }, [matches]);

  function persist(next: CustomChallenge[]) {
    setChallenges(next);
    setStorageError(!saveChallenges(riotId, region, next));
  }

  function save(input: CustomChallengeInput) {
    persist(
      editing === "new"
        ? [
            { ...input, id: crypto.randomUUID(), createdAt: Date.now() },
            ...challenges,
          ]
        : challenges.map((row) =>
            row.id === editing ? { ...row, ...input } : row,
          ),
    );
    setEditing(null);
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-[var(--text)]">Tus retos</h3>
        {editing === null && canAddChallenge(challenges) && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className={SECONDARY}
          >
            Crear reto
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">
        Se guardan solo en este navegador. El progreso sale de las{" "}
        {matches.length} partidas cargadas.
      </p>
      {storageError && (
        <p role="alert" className="mt-2 text-sm text-[var(--bad)]">
          El navegador no dejó guardar los retos. Se perderán al cerrar la página.
        </p>
      )}

      {editing === "new" && (
        <ChallengeForm
          initial={EMPTY}
          champions={champions}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {challenges.length === 0 && editing === null && (
        <p className="mt-3 rounded-md border border-dashed border-[var(--border)] px-4 py-6 text-center text-sm text-[var(--muted)]">
          Todavía no creas ningún reto para este perfil.
        </p>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {challenges.map((challenge) =>
          challenge.id === editing ? (
            <div key={challenge.id} className="sm:col-span-2">
              <ChallengeForm
                initial={challenge}
                champions={champions}
                onSave={save}
                onCancel={() => setEditing(null)}
              />
            </div>
          ) : (
            <CustomCard
              key={challenge.id}
              challenge={challenge}
              matches={matches}
              onEdit={() => setEditing(challenge.id)}
              onDelete={() =>
                persist(challenges.filter((row) => row.id !== challenge.id))
              }
            />
          ),
        )}
      </div>
    </div>
  );
}

function CustomCard({
  challenge,
  matches,
  onEdit,
  onDelete,
}: {
  challenge: CustomChallenge;
  matches: MatchHistoryMatch[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const progress = challengeProgress(challenge, matches);
  const metric = METRICS[challenge.metric];
  const champion = challenge.championKey
    ? (matches.find((match) => match.championKey === challenge.championKey)
        ?.championName ?? challenge.championKey)
    : null;
  const scope = [
    WINDOW_LABELS[challenge.window],
    challenge.queue === "all" ? "todas las colas" : challenge.queue,
    champion,
  ]
    .filter(Boolean)
    .join(" · ");
  const missing = MIN_AVERAGE_GAMES - progress.games;
  const detail =
    progress.games === 0
      ? "Sin partidas que cuenten todavía"
      : metric.average && missing > 0
        ? `${progress.games} partidas contadas · faltan ${missing} para validar el promedio`
        : `${progress.games} ${progress.games === 1 ? "partida contada" : "partidas contadas"}`;

  return (
    <ChallengeCard
      name={challenge.name}
      description={`${metric.label} · ${scope}`}
      detail={detail}
      value={progress.games === 0 ? "—" : String(progress.value)}
      target={String(challenge.target)}
      unit={metric.unit}
      percent={progress.percent}
      completed={progress.completed}
    >
      <div className="mt-2 flex flex-wrap gap-2">
        {confirming ? (
          <>
            <button type="button" onClick={onDelete} className={SECONDARY}>
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className={SECONDARY}
            >
              Conservar
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Editar ${challenge.name}`}
              className={SECONDARY}
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Eliminar ${challenge.name}`}
              className={SECONDARY}
            >
              Eliminar
            </button>
          </>
        )}
      </div>
    </ChallengeCard>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-xs text-[var(--muted)]">
      {label}
      {children}
    </label>
  );
}

function ChallengeForm({
  initial,
  champions,
  onSave,
  onCancel,
}: {
  initial: CustomChallengeInput;
  champions: Array<[key: string, name: string]>;
  onSave: (input: CustomChallengeInput) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState({
    name: initial.name,
    metric: initial.metric,
    target: String(initial.target),
    queue: initial.queue,
    championKey: initial.championKey,
    window: initial.window,
  });
  const metric = METRICS[draft.metric];
  const options =
    draft.championKey && !champions.some(([key]) => key === draft.championKey)
      ? [[draft.championKey, draft.championKey] as const, ...champions]
      : champions;

  function submit(event: FormEvent) {
    event.preventDefault();
    const name = draft.name.trim();
    const target = Number(draft.target);
    if (!name || !(target > 0)) return;
    onSave({ ...draft, name, target });
  }

  return (
    <form
      onSubmit={submit}
      className="mt-3 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-3"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nombre">
          <input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            maxLength={60}
            required
            autoFocus
            className={FIELD}
          />
        </Field>
        <Field label="Qué medir">
          <select
            value={draft.metric}
            onChange={(event) =>
              setDraft({
                ...draft,
                metric: event.target.value as ChallengeMetric,
              })
            }
            className={FIELD}
          >
            {Object.entries(METRICS).map(([value, info]) => (
              <option key={value} value={value}>
                {info.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label={`Meta (${metric.unit})`}>
          <input
            type="number"
            inputMode="decimal"
            value={draft.target}
            onChange={(event) =>
              setDraft({ ...draft, target: event.target.value })
            }
            min={metric.step}
            max={metric.max}
            step={metric.step}
            required
            className={FIELD}
          />
        </Field>
        <Field label="Partidas que cuentan">
          <select
            value={draft.window}
            onChange={(event) =>
              setDraft({
                ...draft,
                window: event.target.value as ChallengeWindow,
              })
            }
            className={FIELD}
          >
            {Object.entries(WINDOW_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Cola">
          <select
            value={draft.queue}
            onChange={(event) =>
              setDraft({
                ...draft,
                queue: event.target.value as MatchQueue | "all",
              })
            }
            className={FIELD}
          >
            {QUEUES.map((queue) => (
              <option key={queue} value={queue}>
                {queue === "all" ? "Todas" : queue}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Campeón">
          <select
            value={draft.championKey}
            onChange={(event) =>
              setDraft({ ...draft, championKey: event.target.value })
            }
            className={FIELD}
          >
            <option value="">Cualquiera</option>
            {options.map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" className={PRIMARY}>
          Guardar reto
        </button>
        <button type="button" onClick={onCancel} className={SECONDARY}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
