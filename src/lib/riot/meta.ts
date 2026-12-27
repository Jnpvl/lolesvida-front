import type { MetaPayload } from "../builds-types";
import type { PlayerRole } from "../history-types";
import { winrateOf } from "../stats";
import { roleFromPosition } from "./analysis";
import { bansOf, loadChallengerSample } from "./challenger-sample";
import { loadChampionIndex } from "./ddragon-index";
import { RiotHttpError } from "./errors";

/** Fewer games than this say nothing about a winrate. */
const MIN_GAMES_FOR_WINRATE = 5;

function percent(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : 0;
}

export async function loadMetaPayload(platform: string): Promise<MetaPayload> {
  const [{ matches, info }, champions] = await Promise.all([
    loadChallengerSample(platform),
    loadChampionIndex(),
  ]);
  if (!champions) {
    throw new RiotHttpError(
      "Data Dragon no respondió.",
      502,
      "catalog_unavailable",
    );
  }

  type Row = {
    games: number;
    wins: number;
    bans: number;
    roles: Map<PlayerRole, number>;
  };
  const rows = new Map<number, Row>();
  const rowOf = (championId: number) => {
    const row = rows.get(championId) ?? {
      games: 0,
      wins: 0,
      bans: 0,
      roles: new Map<PlayerRole, number>(),
    };
    rows.set(championId, row);
    return row;
  };
  for (const match of matches) {
    for (const player of match.info.participants) {
      const row = rowOf(player.championId);
      row.games += 1;
      if (player.win) row.wins += 1;
      const role = roleFromPosition(player.teamPosition);
      if (role) row.roles.set(role, (row.roles.get(role) ?? 0) + 1);
    }
    for (const championId of bansOf(match)) rowOf(championId).bans += 1;
  }

  return {
    sample: info,
    rows: [...rows.entries()]
      .flatMap(([championId, row]) => {
        const champ = champions.byId.get(championId);
        if (!champ) return [];
        return [
          {
            championKey: champ.key,
            championName: champ.name,
            role:
              [...row.roles.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
              null,
            games: row.games,
            wins: row.wins,
            winrate:
              row.games >= MIN_GAMES_FOR_WINRATE
                ? winrateOf(row.wins, row.games - row.wins)
                : null,
            pickrate: percent(row.games, matches.length),
            banrate: percent(row.bans, matches.length),
          },
        ];
      })
      .sort((a, b) => b.games - a.games || b.banrate - a.banrate),
  };
}
