import { liveGameFromSpectator } from "../live-game";
import type { LiveGame, LivePlayerStats, SpectatorCurrentGame } from "../live-game-types";
import { pickSoloFlex } from "../ranks";
import { riotGet } from "./client";
import { loadChampionIndex } from "./ddragon-index";
import { platformUrl } from "./routing";
import type { RiotLeagueEntry, RiotSpectator } from "./types";

function riotIdOf(participant: RiotSpectator["participants"][number]): string {
  if (participant.riotId?.includes("#")) return participant.riotId;
  if (participant.riotIdGameName && participant.riotIdTagline) {
    return `${participant.riotIdGameName}#${participant.riotIdTagline}`;
  }
  return "Invocador#LAN";
}

export async function loadLiveGame(
  puuid: string,
  riotId: string,
  platform: string,
  selfHistory: Array<{ championId: number; win: boolean }>,
): Promise<LiveGame | null> {
  const raw = await riotGet<RiotSpectator>(
    platformUrl(
      platform,
      `/lol/spectator/v5/active-games/by-summoner/${encodeURIComponent(puuid)}`,
    ),
    { ttlSeconds: 30, allow404: true },
  );
  if (!raw) return null;

  const { byId } = await loadChampionIndex();
  const stats: LivePlayerStats[] = [];

  for (const participant of raw.participants) {
    if (participant.bot) continue;
    const id = riotIdOf(participant);
    const champ = byId.get(participant.championId);
    let tier: string | undefined;
    let division: string | undefined;
    if (participant.puuid) {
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
        tier = entry?.tier;
        division = entry?.rank;
      } catch {
        /* rank optional */
      }
    }
    const isSelf = participant.puuid === puuid || id.toLowerCase() === riotId.toLowerCase();
    const selfGames = isSelf
      ? selfHistory.filter((m) => m.championId === participant.championId)
      : [];
    stats.push({
      riotId: id,
      region: platform,
      role: champ?.role ?? "Mid",
      tier,
      division,
      championGames: selfGames.length,
      championWins: selfGames.filter((m) => m.win).length,
      isSelf,
    });
  }

  const game: SpectatorCurrentGame = {
    gameId: raw.gameId,
    gameStartTime: raw.gameStartTime,
    gameQueueConfigId: raw.gameQueueConfigId,
    participants: raw.participants.map((participant) => {
      const champ = byId.get(participant.championId);
      return {
        puuid: participant.puuid,
        riotId: riotIdOf(participant),
        championId: participant.championId,
        spell1Id: participant.spell1Id,
        spell2Id: participant.spell2Id,
        teamId: participant.teamId,
        bot: participant.bot,
        championKey: champ?.key,
        championName: champ?.name,
      };
    }),
  };

  return liveGameFromSpectator(game, stats);
}
