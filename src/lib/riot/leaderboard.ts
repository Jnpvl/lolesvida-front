import { championIconUrl } from "../ddragon";
import type {
  LeaderboardPayload,
  LeaderboardQueue,
  LeaderboardRow,
  LeaderboardTierFilter,
} from "../leaderboard";
import { APEX_TIERS, loadApexLeague, type ApexTier } from "./challenger-sample";
import { assertRiotKey, collectPool, riotGet } from "./client";
import { championsById } from "./ddragon-index";
import { platformUrl, regionalUrl } from "./routing";
import type { RiotAccount, RiotLeagueItem, RiotMastery } from "./types";

const DAY = 86_400;
const MAX_ROWS = 40;
/** Mastery costs one extra request per player, so only the podium area gets it. */
const ROWS_WITH_MASTERY = 12;

const QUEUE_API: Record<LeaderboardQueue, string> = {
  "Solo/Duo": "RANKED_SOLO_5x5",
  Flex: "RANKED_FLEX_SR",
};

export function parseLeaderboardTier(value: string | null): LeaderboardTierFilter {
  return APEX_TIERS.find((tier) => tier === value?.toUpperCase()) ?? "ALL";
}

export async function loadLeaderboardPayload(
  platform: string,
  queue: LeaderboardQueue,
  filter: LeaderboardTierFilter,
): Promise<LeaderboardPayload> {
  assertRiotKey();
  const entries: Array<RiotLeagueItem & { tier: ApexTier }> = [];
  for (const tier of filter === "ALL" ? APEX_TIERS : [filter]) {
    if (entries.length >= MAX_ROWS) break;
    const league = await loadApexLeague(platform, tier, QUEUE_API[queue]);
    entries.push(...league.map((entry) => ({ ...entry, tier })));
  }
  const top = entries.slice(0, MAX_ROWS);
  const byId = await championsById();

  const accounts = await collectPool(top, async (entry, index) => {
    const account = await riotGet<RiotAccount>(
      regionalUrl(
        platform,
        `/riot/account/v1/accounts/by-puuid/${encodeURIComponent(entry.puuid ?? "")}`,
      ),
      { ttlSeconds: DAY, persist: true },
    );
    return account?.gameName && account.tagLine
      ? { entry, index, riotId: `${account.gameName}#${account.tagLine}` }
      : null;
  });

  const mastery = new Map<string, NonNullable<LeaderboardRow["topChamps"]>>();
  await collectPool(
    accounts.values.filter((row) => row.index < ROWS_WITH_MASTERY),
    async ({ entry }) => {
      const puuid = entry.puuid ?? "";
      const rows = await riotGet<RiotMastery[]>(
        platformUrl(
          platform,
          `/lol/champion-mastery/v4/champion-masteries/by-puuid/${encodeURIComponent(puuid)}/top?count=3`,
        ),
        { ttlSeconds: DAY, persist: true },
      );
      mastery.set(
        puuid,
        (rows ?? []).flatMap((row) => {
          const champ = byId.get(row.championId);
          return champ
            ? [
                {
                  championKey: champ.key,
                  championName: champ.name,
                  iconUrl: championIconUrl(champ.key),
                },
              ]
            : [];
        }),
      );
      return true;
    },
  ).catch(() => null);

  return {
    partial: accounts.missing > 0,
    rows: accounts.values.map(({ entry, index, riotId }) => ({
      id: entry.puuid ?? riotId,
      position: index + 1,
      riotId,
      region: platform,
      tier: entry.tier,
      leaguePoints: entry.leaguePoints,
      wins: entry.wins,
      losses: entry.losses,
      topChamps: mastery.get(entry.puuid ?? "") ?? null,
    })),
  };
}
