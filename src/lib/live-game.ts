import { challengeTierEs } from "./labels";
import type { LiveAlert, LivePlayer, LiveRank } from "./live-game-types";

const DIVISIONS = ["IV", "III", "II", "I"] as const;
const TIERS = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "EMERALD",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
] as const;
/** From Master upwards there are no divisions. */
const APEX_INDEX = 7;

export const UNRANKED: LiveRank = { tier: "", label: "Sin clasificar" };
export const RANK_UNAVAILABLE: LiveRank = {
  tier: "",
  label: "Rango no disponible",
};

function rankValue(rank: LiveRank): number {
  const index = TIERS.indexOf(rank.tier as (typeof TIERS)[number]);
  if (index >= APEX_INDEX) return APEX_INDEX * 4 + (index - APEX_INDEX);
  const division = DIVISIONS.indexOf(
    rank.division as (typeof DIVISIONS)[number],
  );
  return index * 4 + Math.max(0, division);
}

function rankFromValue(value: number): LiveRank {
  const rounded = Math.round(value);
  if (rounded >= APEX_INDEX * 4) {
    const tier = TIERS[APEX_INDEX + (rounded - APEX_INDEX * 4)];
    return { tier, label: challengeTierEs(tier) };
  }
  return formatRank(TIERS[Math.floor(rounded / 4)], DIVISIONS[rounded % 4]);
}

export function formatRank(tier?: string, division?: string): LiveRank {
  const key = (tier ?? "").toUpperCase();
  const index = TIERS.indexOf(key as (typeof TIERS)[number]);
  if (index < 0) return UNRANKED;
  if (index >= APEX_INDEX || !division) {
    return { tier: key, label: challengeTierEs(key) };
  }
  return { tier: key, division, label: `${challengeTierEs(key)} ${division}` };
}

/** Average over the players whose rank is known. */
export function averageRank(players: LivePlayer[]): LiveRank {
  const ranked = players.filter((player) => player.rank.tier);
  if (ranked.length === 0) {
    return players.some((player) => player.rank === RANK_UNAVAILABLE)
      ? RANK_UNAVAILABLE
      : UNRANKED;
  }
  const total = ranked.reduce((sum, player) => sum + rankValue(player.rank), 0);
  return rankFromValue(total / ranked.length);
}

export function buildLiveAlerts(players: LivePlayer[]): LiveAlert[] {
  const self = players.find((player) => player.isSelf);
  if (!self) return [];
  const alerts: LiveAlert[] = [];
  const [topEnemy, nextEnemy] = players
    .filter((player) => player.teamId !== self.teamId && player.rank.tier)
    .sort((a, b) => rankValue(b.rank) - rankValue(a.rank));
  if (
    topEnemy &&
    (!nextEnemy || rankValue(topEnemy.rank) > rankValue(nextEnemy.rank))
  ) {
    alerts.push({
      id: "top-rank",
      text: `Rival de mayor rango: ${topEnemy.championName} (${topEnemy.rank.label})`,
    });
  }
  if (self.record && self.record.games > 0) {
    const { games, wins } = self.record;
    alerts.push({
      id: "self-record",
      text: `Tu historial reciente con ${self.championName}: ${wins}V–${games - wins}D`,
    });
  }
  return alerts;
}

export function liveQueueLabel(queueId: number): string {
  if (queueId === 420) return "Solo/Duo";
  if (queueId === 440) return "Flex";
  if (queueId === 450) return "ARAM";
  if ([400, 430, 480, 490].includes(queueId)) return "Normal";
  if (queueId === 0) return "Personalizada";
  return "Otro modo";
}
