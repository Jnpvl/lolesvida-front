import { challengeTierEs } from "./labels";

export type LeagueEntry = {
  queueType: string;
  tier?: string;
  rank?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
};

const QUEUE_LABELS: Record<string, string> = {
  RANKED_SOLO_5x5: "Solo/Duo",
  RANKED_FLEX_SR: "Flex",
  RANKED_FLEX_TT: "Flex 3v3",
};

export function queueLabel(queueType: string): string {
  return QUEUE_LABELS[queueType] ?? queueType.replace(/_/g, " ");
}

export function formatTierRank(entry: LeagueEntry): string {
  if (!entry.tier) return "Sin clasificar";
  const tier = challengeTierEs(entry.tier);
  if (["MASTER", "GRANDMASTER", "CHALLENGER"].includes(entry.tier.toUpperCase())) {
    return tier;
  }
  return entry.rank ? `${tier} ${entry.rank}` : tier;
}

/** CommunityDragon mini crest (official-style tier emblem). */
export function tierEmblemUrl(tier?: string): string | null {
  if (!tier) return null;
  const key = tier.toLowerCase();
  return `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-mini-crests/${key}.png`;
}

export function pickSoloFlex(entries: LeagueEntry[] | unknown[]): {
  solo?: LeagueEntry;
  flex?: LeagueEntry;
} {
  const list = (entries ?? []) as LeagueEntry[];
  return {
    solo: list.find((e) => e.queueType === "RANKED_SOLO_5x5"),
    flex: list.find((e) => e.queueType === "RANKED_FLEX_SR"),
  };
}
