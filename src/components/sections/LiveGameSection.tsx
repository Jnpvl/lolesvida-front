import { AssetIcon } from "@/components/AssetIcon";
import { RiotLink } from "@/components/RiotLink";
import { championIconUrl, spellIconUrl, spellName } from "@/lib/ddragon";
import type {
  LiveGame,
  LiveGameStatus,
  LivePlayer,
} from "@/lib/live-game-types";
import { formatDuration, winrateOf, wrTextClass } from "@/lib/stats";

function PlayerRow({ player }: { player: LivePlayer }) {
  const winrate = player.record
    ? winrateOf(player.record.wins, player.record.games - player.record.wins)
    : 0;
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-md px-2 py-2 ${
        player.isSelf ? "bg-[var(--accent)]/10" : ""
      }`}
    >
      <div className="flex items-center gap-1">
        <AssetIcon
          src={player.championKey ? championIconUrl(player.championKey) : null}
          alt={player.championName}
          size={36}
        />
        <div className="flex flex-col gap-0.5">
          {player.spells.map((spell, index) => (
            <AssetIcon
              key={index}
              src={spell ? spellIconUrl(spell) : null}
              alt={spellName(spell)}
              size={16}
            />
          ))}
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-1.5">
            <RiotLink
              region={player.region}
              riotId={player.riotId}
              className={`truncate text-sm hover:text-[var(--accent)] ${
                player.isSelf ? "font-medium text-[var(--text)]" : "text-[var(--text)]"
              }`}
            />
            {player.isSelf && (
              <span className="shrink-0 text-[11px] font-medium text-[var(--accent)]">
                Este perfil
              </span>
            )}
          </div>
          <span className="shrink-0 text-xs text-[var(--muted)]">{player.rank.label}</span>
        </div>
        <p className="mt-0.5 text-[11px] text-[var(--muted)]">
          {player.championName}
          {player.record && (
            <span className="tabular">
              {" · "}
              {player.record.games} partidas recientes ·{" "}
              <span className={wrTextClass(winrate)}>{winrate.toFixed(1)}%</span>
            </span>
          )}
        </p>
      </div>
    </li>
  );
}

function TeamBlock({
  title,
  rank,
  players,
  tone,
}: {
  title: string;
  rank: string;
  players: LivePlayer[];
  tone: "blue" | "red";
}) {
  const border = tone === "blue" ? "border-[var(--blue)]" : "border-[var(--red)]";
  const label = tone === "blue" ? "text-[var(--blue)]" : "text-[var(--red)]";
  return (
    <section className={`min-w-0 border-l-2 ${border} pl-3`}>
      <header className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className={`text-sm font-medium ${label}`}>{title}</h3>
        <p className="text-xs text-[var(--muted)]">{rank}</p>
      </header>
      <div className="overflow-x-auto">
        <ul className="min-w-[17.5rem] space-y-0.5">
          {players.map((player) => (
            <PlayerRow key={player.id} player={player} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export function LiveGameSection({
  game,
  status,
}: {
  game: LiveGame | null;
  status: LiveGameStatus;
}) {
  if (!game) {
    return (
      <p className="px-2 py-10 text-center text-sm text-[var(--muted)]">
        {status === "unavailable"
          ? "Riot no respondió si hay una partida en curso. Actualiza el perfil para volver a preguntar."
          : "No está en una partida ahora mismo."}
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Lectura rápida
        </h2>
        <p className="mt-2 text-sm text-[var(--text)]">
          <span className="font-medium">{game.queueLabel}</span>
          <span className="text-[var(--muted)]"> · </span>
          {game.durationSeconds === null ? (
            <span className="text-[var(--muted)]">cargando la partida</span>
          ) : (
            <>
              <span className="tabular">
                {formatDuration(game.durationSeconds)}
              </span>
              <span className="text-[var(--muted)]"> al consultar</span>
            </>
          )}
        </p>
        <p className="mt-1 text-sm text-[var(--text)]">
          <span className="text-[var(--blue)]">Equipo Azul</span>{" "}
          <span className="font-medium">{game.blueRank.label}</span>
          <span className="text-[var(--muted)]"> vs </span>
          <span className="text-[var(--red)]">Equipo Rojo</span>{" "}
          <span className="font-medium">{game.redRank.label}</span>
        </p>
        {game.alerts.length > 0 && (
          <ul className="mt-3 space-y-1">
            {game.alerts.map((alert) => (
              <li key={alert.id} className="text-sm leading-snug text-[var(--text)]">
                {alert.text}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <TeamBlock
          title="Equipo Azul"
          rank={game.blueRank.label}
          players={game.blue}
          tone="blue"
        />
        <TeamBlock
          title="Equipo Rojo"
          rank={game.redRank.label}
          players={game.red}
          tone="red"
        />
      </div>
    </div>
  );
}
