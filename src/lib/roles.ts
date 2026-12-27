import type { MatchHistoryMatch, PlayerRole } from "./history-types";
import { winrateOf } from "./stats";

export const ROLES: PlayerRole[] = ["Top", "Jungla", "Mid", "ADC", "Soporte"];

export type RoleShare = {
  role: PlayerRole;
  games: number;
  wins: number;
  losses: number;
  /** Share of the Summoner's Rift games with a known lane, 0–100. */
  share: number;
  winrate: number;
};

/** ARAM has no lanes and remakes do not count, so both stay out. */
export function rolesFromHistory(matches: MatchHistoryMatch[]): RoleShare[] {
  const rows = matches.flatMap((match) => {
    if (match.queue === "ARAM" || match.remake) return [];
    const role = match.participants.find((player) => player.isSelf)?.role;
    return role ? [{ role, win: match.win }] : [];
  });
  return ROLES.map((role) => {
    const played = rows.filter((row) => row.role === role);
    const wins = played.filter((row) => row.win).length;
    const losses = played.length - wins;
    return {
      role,
      games: played.length,
      wins,
      losses,
      share: rows.length > 0 ? Math.round((played.length / rows.length) * 100) : 0,
      winrate: winrateOf(wins, losses),
    };
  });
}
