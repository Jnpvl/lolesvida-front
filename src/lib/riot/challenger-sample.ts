import type { SampleInfo } from "../builds-types";
import { assertRiotKey, collectPool, riotGet } from "./client";
import { isRemake, loadMatches, loadMatchIds, newestFirst } from "./matches";
import { platformUrl } from "./routing";
import type { RiotLeagueList, RiotMatch } from "./types";

const PLAYERS = 10;
const MATCHES_PER_PLAYER = 6;
const MAX_MATCHES = 40;
const LIST_SIZE = 40;

export const APEX_TIERS = ["CHALLENGER", "GRANDMASTER", "MASTER"] as const;
export type ApexTier = (typeof APEX_TIERS)[number];

/** Top of an apex league, best LP first. The full list can exceed 10,000 rows. */
export async function loadApexLeague(
  platform: string,
  tier: ApexTier,
  queue = "RANKED_SOLO_5x5",
): Promise<RiotLeagueList["entries"]> {
  const league = await riotGet<RiotLeagueList>(
    platformUrl(
      platform,
      `/lol/league/v4/${tier.toLowerCase()}leagues/by-queue/${queue}`,
    ),
    {
      ttlSeconds: 300,
      persist: true,
      trim: (raw) => ({
        tier: raw.tier,
        queue: raw.queue,
        entries: [...(raw.entries ?? [])]
          .filter((entry) => entry.puuid)
          .sort((a, b) => b.leaguePoints - a.leaguePoints)
          .slice(0, LIST_SIZE)
          .map(({ puuid, leaguePoints, wins, losses }) => ({
            puuid,
            leaguePoints,
            wins,
            losses,
          })),
      }),
    },
  );
  return league?.entries ?? [];
}

/** Recent Solo/Duo matches of the best Challenger players in a region. */
export async function loadChallengerSample(
  platform: string,
): Promise<{ matches: RiotMatch[]; info: SampleInfo }> {
  assertRiotKey();
  const top = (await loadApexLeague(platform, "CHALLENGER")).slice(0, PLAYERS);
  const lists = await collectPool(top, (entry) =>
    loadMatchIds(platform, entry.puuid ?? "", 420, MATCHES_PER_PLAYER, 1_800),
  );
  const ids = newestFirst(lists.values.flat()).slice(0, MAX_MATCHES);
  const loaded = await loadMatches(platform, ids);
  const matches = loaded.values.filter((match) => !isRemake(match));
  return {
    matches,
    info: {
      region: platform,
      players: lists.values.length,
      matches: matches.length,
      partial: lists.missing > 0 || loaded.missing > 0,
    },
  };
}

export function bansOf(match: RiotMatch): Set<number> {
  return new Set(
    (match.info.teams ?? [])
      .flatMap((team) => team.bans ?? [])
      .map((ban) => ban.championId)
      .filter((id) => id > 0),
  );
}
