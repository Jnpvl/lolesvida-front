import type { DuoTag } from "./history-types";

export type Streak = { kind: "win" | "loss"; count: number };

export function winrateOf(wins: number, losses: number): number {
  const total = wins + losses;
  if (total <= 0) return 0;
  return Math.round((wins / total) * 1000) / 10;
}

/** Green ≥ 55, neutral 45–54, red below 45. */
export function wrTone(winrate: number): "good" | "neutral" | "bad" {
  if (winrate >= 55) return "good";
  if (winrate >= 45) return "neutral";
  return "bad";
}

export function wrTextClass(winrate: number): string {
  const tone = wrTone(winrate);
  if (tone === "good") return "text-[var(--good)]";
  if (tone === "bad") return "text-[var(--bad)]";
  return "text-[var(--text)]";
}

export function wrBarClass(winrate: number): string {
  const tone = wrTone(winrate);
  if (tone === "good") return "bg-[var(--good)]";
  if (tone === "bad") return "bg-[var(--bad)]";
  return "bg-[var(--muted)]";
}

export function kdaRatio(kills: number, deaths: number, assists: number): number {
  return Math.round(((kills + assists) / Math.max(1, deaths)) * 100) / 100;
}

export function duoTagFor(winrate: number): DuoTag {
  if (winrate >= 55) return "winning_duo";
  if (winrate >= 45) return "neutral";
  return "trap_duo";
}

export function streakOf(winsNewestFirst: boolean[]): Streak {
  if (winsNewestFirst.length === 0) return { kind: "win", count: 0 };
  const kind = winsNewestFirst[0] ? "win" : "loss";
  let count = 0;
  for (const win of winsNewestFirst) {
    if ((kind === "win") !== win) break;
    count += 1;
  }
  return { kind, count };
}

export function formatStreak(streak: Streak): string {
  if (streak.count <= 0) return "Sin racha";
  const noun =
    streak.kind === "win"
      ? streak.count === 1
        ? "victoria"
        : "victorias"
      : streak.count === 1
        ? "derrota"
        : "derrotas";
  return `${streak.count} ${noun}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatUpdatedAgo(at: number, now = Date.now()): string {
  const seconds = Math.max(0, Math.floor((now - at) / 1000));
  if (seconds < 60) return "Actualizado hace unos segundos";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Actualizado hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "Actualizado hace 1 h" : `Actualizado hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Actualizado hace 1 d" : `Actualizado hace ${days} d`;
}

export function formatAgo(iso: string, now = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "hace un momento";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "hace 1 h" : `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "hace 1 d" : `hace ${days} d`;
}

export function formatDamage(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.round(value));
}

export function csPerMin(cs: number, durationSeconds: number): number {
  const minutes = durationSeconds / 60;
  if (minutes <= 0) return 0;
  return Math.round((cs / minutes) * 10) / 10;
}

type Summarizable = {
  win: boolean;
  kills: number;
  deaths: number;
  assists: number;
  csPerMin: number;
};

export function summarizeMatches(matches: Summarizable[]): {
  wins: number;
  losses: number;
  winrate: number;
  avgKda: number;
  avgCsPerMin: number;
  streak: Streak;
} {
  const wins = matches.filter((match) => match.win).length;
  const losses = matches.length - wins;
  const kills = matches.reduce((sum, match) => sum + match.kills, 0);
  const deaths = matches.reduce((sum, match) => sum + match.deaths, 0);
  const assists = matches.reduce((sum, match) => sum + match.assists, 0);
  const avgCs =
    matches.length > 0
      ? Math.round(
          (matches.reduce((sum, match) => sum + match.csPerMin, 0) /
            matches.length) *
            10,
        ) / 10
      : 0;
  return {
    wins,
    losses,
    winrate: winrateOf(wins, losses),
    avgKda: matches.length > 0 ? kdaRatio(kills, deaths, assists) : 0,
    avgCsPerMin: avgCs,
    streak: streakOf(matches.map((match) => match.win)),
  };
}
