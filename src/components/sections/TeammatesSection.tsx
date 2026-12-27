"use client";

import { AssetIcon } from "@/components/AssetIcon";
import { RiotLink } from "@/components/RiotLink";
import { profileIconUrl } from "@/lib/ddragon";
import type { DuoTag, FrequentTeammate } from "@/lib/history-types";
import { formatAgo, wrTextClass } from "@/lib/stats";

const TAGS: Record<DuoTag, { label: string; className: string }> = {
  winning_duo: {
    label: "Dúo ganador",
    className: "bg-[var(--good)]/15 text-[var(--good)]",
  },
  neutral: {
    label: "Sinergia neutra",
    className: "border border-[var(--border)] text-[var(--muted)]",
  },
  trap_duo: {
    label: "Dúo trampa",
    className: "bg-[var(--bad)]/15 text-[var(--bad)]",
  },
};

function Tag({ tag }: { tag: DuoTag }) {
  const meta = TAGS[tag];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.className}`}>
      {meta.label}
    </span>
  );
}

export function TeammatesCard({
  teammates,
  onShowAll,
}: {
  teammates: FrequentTeammate[];
  onShowAll: () => void;
}) {
  const top = teammates.slice(0, 5);
  if (top.length === 0) return null;

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        Jugadores con los que más juegas
      </p>
      <ul className="mt-3 space-y-3">
        {top.map((mate) => (
          <li key={mate.riotId} className="flex items-center gap-2">
            <AssetIcon
              src={profileIconUrl(mate.profileIconId)}
              alt=""
              size={28}
              rounded="md"
            />
            <div className="min-w-0 flex-1">
              <RiotLink
                region={mate.region}
                riotId={mate.riotId}
                className="block truncate text-sm text-[var(--text)] hover:text-[var(--accent)]"
              />
              <p className="tabular text-[11px] text-[var(--muted)]">
                {mate.gamesTogether} juntas · {mate.wins}V {mate.losses}D
              </p>
            </div>
            <span className={`tabular text-sm font-medium ${wrTextClass(mate.winrate)}`}>
              {mate.winrate.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onShowAll}
        className="mt-1 min-h-10 text-xs font-medium text-[var(--accent)] hover:underline"
      >
        Ver todos
      </button>
    </div>
  );
}

export function TeammatesList({ teammates }: { teammates: FrequentTeammate[] }) {
  if (teammates.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
        Nadie se repite en tu equipo en las partidas analizadas.
      </p>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-[var(--text)]">
        Jugadores con los que más juegas
      </h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Compañeros frecuentes, récord juntos y última partida.
      </p>
      <ul className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {teammates.slice(0, 8).map((mate) => (
          <li
            key={mate.riotId}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
          >
            <div className="flex min-w-[12rem] flex-1 items-center gap-2">
              <AssetIcon
                src={profileIconUrl(mate.profileIconId)}
                alt=""
                size={32}
                rounded="md"
              />
              <div className="min-w-0">
                <RiotLink
                  region={mate.region}
                  riotId={mate.riotId}
                  className="block truncate text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                />
                <p className="text-[11px] text-[var(--muted)]">
                  {mate.usualRole
                    ? `Rol habitual: ${mate.usualRole}`
                    : "Solo partidas de ARAM"}
                </p>
              </div>
            </div>
            <p className="tabular text-sm text-[var(--text)]">
              {mate.gamesTogether} juntas
            </p>
            <p className="tabular text-sm text-[var(--muted)]">
              {mate.wins}V {mate.losses}D
            </p>
            <p className={`tabular text-sm font-medium ${wrTextClass(mate.winrate)}`}>
              {mate.winrate.toFixed(1)}%
            </p>
            <Tag tag={mate.tag} />
            <p className="text-xs text-[var(--muted)]">
              {formatAgo(mate.lastPlayedTogetherAt)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
