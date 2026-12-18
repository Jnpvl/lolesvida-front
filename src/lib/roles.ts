import { ROLES } from "./game-catalog";
import type { MatchHistoryMatch, PlayerRole } from "./history-types";
import { winrateOf } from "./stats";

export type RoleShare = {
  role: PlayerRole;
  games: number;
  wins: number;
  losses: number;
  /** Share of Summoner's Rift games, 0–100. */
  share: number;
  winrate: number;
};

/** Role split from the loaded history. ARAM has no lane, so it stays out. */
export function rolesFromHistory(matches: MatchHistoryMatch[]): RoleShare[] {
  const counts = new Map<PlayerRole, { games: number; wins: number }>();
  for (const role of ROLES) counts.set(role, { games: 0, wins: 0 });

  for (const match of matches) {
    if (match.queue === "ARAM") continue;
    const self = match.participants.find((player) => player.isSelf);
    if (!self) continue;
    const bucket = counts.get(self.role);
    if (!bucket) continue;
    bucket.games += 1;
    if (match.win) bucket.wins += 1;
  }

  const total = [...counts.values()].reduce((sum, row) => sum + row.games, 0);
  return ROLES.map((role) => {
    const row = counts.get(role) ?? { games: 0, wins: 0 };
    const losses = row.games - row.wins;
    return {
      role,
      games: row.games,
      wins: row.wins,
      losses,
      share: total > 0 ? Math.round((row.games / total) * 100) : 0,
      winrate: winrateOf(row.wins, losses),
    };
  });
}
