import type { MatchHistoryMatch } from "../history-types";
import {
  averageRank,
  buildLiveAlerts,
  formatRank,
  liveQueueLabel,
  RANK_UNAVAILABLE,
} from "../live-game";
import type {
  LiveGame,
  LiveGameStatus,
  LivePlayer,
  LiveRank,
} from "../live-game-types";
import { pickSoloFlex } from "../ranks";
import { loadAccount } from "./account";
import { assertRiotKey, mapPool, riotGet } from "./client";
import { championsById } from "./ddragon-index";
import { platformUrl } from "./routing";
import { spellKeyFromId } from "./spells";
import type { RiotLeagueEntry, RiotSpectator } from "./types";

type Participant = RiotSpectator["participants"][number];

function riotIdOf(participant: Participant): string | null {
  if (participant.riotId?.includes("#")) return participant.riotId;
  if (participant.riotIdGameName && participant.riotIdTagline) {
    return `${participant.riotIdGameName}#${participant.riotIdTagline}`;
  }
  return null;
}

async function loadRank(
  platform: string,
  participant: Participant,
): Promise<LiveRank> {
  if (!participant.puuid) return RANK_UNAVAILABLE;
  try {
    const entries =
      (await riotGet<RiotLeagueEntry[]>(
        platformUrl(
          platform,
          `/lol/league/v4/entries/by-puuid/${encodeURIComponent(participant.puuid)}`,
        ),
        { ttlSeconds: 120 },
      )) ?? [];
    const { solo, flex } = pickSoloFlex(entries);
    const entry = solo ?? flex;
    return formatRank(entry?.tier, entry?.rank);
  } catch {
    return RANK_UNAVAILABLE;
  }
}

/** Null means Riot confirmed the player is not in a match. */
export async function loadLiveGame(
  puuid: string,
  platform: string,
  history: MatchHistoryMatch[],
): Promise<LiveGame | null> {
  const raw = await riotGet<RiotSpectator>(
    platformUrl(
      platform,
      `/lol/spectator/v5/active-games/by-summoner/${encodeURIComponent(puuid)}`,
    ),
    { ttlSeconds: 30, allow404: true },
  );
  if (!raw) return null;

  const byId = await championsById();
  const humans = raw.participants.filter((participant) => !participant.bot);
  const players = await mapPool(
    humans,
    async (participant, index): Promise<LivePlayer> => {
      const champ = byId.get(participant.championId);
      const isSelf = participant.puuid === puuid;
      const played = isSelf
        ? history.filter(
            (match) =>
              !match.remake && match.championId === participant.championId,
          )
        : [];
      return {
        id: participant.puuid || `anon-${index}`,
        riotId: riotIdOf(participant),
        region: platform,
        championId: participant.championId,
        championName: champ?.name ?? "Campeón",
        championKey: champ?.key ?? "",
        spells: [
          spellKeyFromId(participant.spell1Id),
          spellKeyFromId(participant.spell2Id),
        ],
        teamId: participant.teamId,
        rank: await loadRank(platform, participant),
        record:
          played.length > 0
            ? {
                games: played.length,
                wins: played.filter((match) => match.win).length,
              }
            : null,
        isSelf,
      };
    },
  );
  const blue = players.filter((player) => player.teamId === 100);
  const red = players.filter((player) => player.teamId === 200);
  const now = Date.now();
  return {
    gameId: raw.gameId,
    queueId: raw.gameQueueConfigId,
    queueLabel: liveQueueLabel(raw.gameQueueConfigId),
    durationSeconds:
      raw.gameStartTime > 0
        ? Math.max(0, Math.floor((now - raw.gameStartTime) / 1000))
        : null,
    fetchedAt: new Date(now).toISOString(),
    blueRank: averageRank(blue),
    redRank: averageRank(red),
    alerts: buildLiveAlerts(players),
    blue,
    red,
  };
}

export async function loadLivePayload(
  riotId: string,
  platform: string,
): Promise<{ liveGame: LiveGame | null; liveGameStatus: LiveGameStatus }> {
  assertRiotKey();
  const account = await loadAccount(riotId, platform);
  const liveGame = await loadLiveGame(account.puuid, platform, []);
  return { liveGame, liveGameStatus: liveGame ? "in_game" : "not_in_game" };
}
