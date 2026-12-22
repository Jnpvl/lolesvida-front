import { championIconUrl } from "../ddragon";
import {
  LEADERBOARD_ROWS,
  type LeaderboardQueue,
  type LeaderboardRegion,
  type LeaderboardRow,
} from "../leaderboard";
import { regionLabel } from "../regions";
import { canUseRiot, mapPool, riotGet, riotKeyState } from "./client";
import { loadChampionIndex } from "./ddragon-index";
import { isRiotAuthError } from "./errors";
import { platformUrl, regionalUrl } from "./routing";
import type { RiotAccount, RiotLeagueList, RiotMastery, RiotSummoner } from "./types";

const PLATFORM: Record<LeaderboardRegion, string> = {
  LAN: "la1",
  LAS: "la2",
  NA: "na1",
  KR: "kr",
  EUW: "euw1",
  BR: "br1",
};

const QUEUE_API: Record<LeaderboardQueue, string> = {
  "Solo/Duo": "RANKED_SOLO_5x5",
  Flex: "RANKED_FLEX_SR",
};

const TIER_PATH: Record<LeaderboardRow["tier"], string> = {
  CHALLENGER: "challengerleagues",
  GRANDMASTER: "grandmasterleagues",
  MASTER: "masterleagues",
};

export type LeaderboardPayload = {
  rows: LeaderboardRow[];
  usingMockData: boolean;
  dataSource: "riot" | "mock";
  keyState: "live" | "pending" | "expired";
};

function mockPayload(
  region: LeaderboardRegion,
  queue: LeaderboardQueue,
): LeaderboardPayload {
  return {
    rows: LEADERBOARD_ROWS.filter(
      (row) => row.regionLabel === region && row.queue === queue,
    ),
    usingMockData: true,
    dataSource: "mock",
    keyState: riotKeyState() === "expired" ? "expired" : "pending",
  };
}

async function resolvePuuid(
  platform: string,
  entry: { puuid?: string; summonerId?: string },
): Promise<string | null> {
  if (entry.puuid) return entry.puuid;
  if (!entry.summonerId) return null;
  const summoner = await riotGet<RiotSummoner>(
    platformUrl(
      platform,
      `/lol/summoner/v4/summoners/${encodeURIComponent(entry.summonerId)}`,
    ),
    { ttlSeconds: 600, allow404: true },
  );
  return summoner?.puuid ?? null;
}

export async function loadLeaderboardPayload(
  region: LeaderboardRegion,
  queue: LeaderboardQueue,
): Promise<LeaderboardPayload> {
  if (!canUseRiot()) return mockPayload(region, queue);

  const platform = PLATFORM[region];
  const queueApi = QUEUE_API[queue];

  try {
    const lists = await Promise.all(
      (["CHALLENGER", "GRANDMASTER", "MASTER"] as const).map((tier) =>
        riotGet<RiotLeagueList>(
          platformUrl(
            platform,
            `/lol/league/v4/${TIER_PATH[tier]}/by-queue/${queueApi}`,
          ),
          { ttlSeconds: 180 },
        ),
      ),
    );

    const combined = lists.flatMap((list, index) => {
      const tier = (["CHALLENGER", "GRANDMASTER", "MASTER"] as const)[index];
      return (list?.entries ?? []).map((entry) => ({ ...entry, tier }));
    });

    combined.sort((a, b) => {
      const rank = { CHALLENGER: 3, GRANDMASTER: 2, MASTER: 1 };
      const td = rank[b.tier] - rank[a.tier];
      if (td !== 0) return td;
      return b.leaguePoints - a.leaguePoints;
    });

    const slice = combined.slice(0, 40);
    const { byId } = await loadChampionIndex();

    const rows = (
      await mapPool(slice, async (entry, index) => {
        const puuid = await resolvePuuid(platform, entry);
        if (!puuid) return null;
        const account = await riotGet<RiotAccount>(
          regionalUrl(
            platform,
            `/riot/account/v1/accounts/by-puuid/${encodeURIComponent(puuid)}`,
          ),
          { ttlSeconds: 600, allow404: true },
        );
        if (!account) return null;

        let topChamps: LeaderboardRow["topChamps"] = [];
        if (index < 12) {
          try {
            const mastery =
              (await riotGet<RiotMastery[]>(
                platformUrl(
                  platform,
                  `/lol/champion-mastery/v4/top-by-puuid/${encodeURIComponent(puuid)}?count=3`,
                ),
                { ttlSeconds: 600 },
              )) ?? [];
            topChamps = mastery
              .map((row) => byId.get(row.championId))
              .filter((champ): champ is NonNullable<typeof champ> => Boolean(champ?.key))
              .map((champ) => ({
                championKey: champ.key,
                championName: champ.name,
                iconUrl: championIconUrl(champ.key),
              }));
          } catch {
            topChamps = [];
          }
        }

        const riotId = `${account.gameName}#${account.tagLine}`;
        return {
          id: `${region}-${queue}-${puuid}`,
          position: 0,
          riotId,
          region: platform,
          regionLabel: region,
          queue,
          tier: entry.tier,
          leaguePoints: entry.leaguePoints,
          wins: entry.wins,
          losses: entry.losses,
          topChamps,
        } satisfies LeaderboardRow;
      })
    ).filter((row): row is LeaderboardRow => Boolean(row));

    rows.forEach((row, index) => {
      row.position = index + 1;
    });

    return {
      rows,
      usingMockData: false,
      dataSource: "riot",
      keyState: "live",
    };
  } catch (err) {
    if (isRiotAuthError(err)) return mockPayload(region, queue);
    throw err;
  }
}

export function parseLeaderboardRegion(value: string | null): LeaderboardRegion {
  const raw = (value ?? "LAN").trim().toUpperCase();
  if (raw === "LAN" || raw === "LAS" || raw === "NA" || raw === "KR" || raw === "EUW" || raw === "BR") {
    return raw;
  }
  const fromPlatform = regionLabel(value ?? "");
  if (
    fromPlatform === "LAN" ||
    fromPlatform === "LAS" ||
    fromPlatform === "NA" ||
    fromPlatform === "KR" ||
    fromPlatform === "EUW" ||
    fromPlatform === "BR"
  ) {
    return fromPlatform;
  }
  return "LAN";
}
