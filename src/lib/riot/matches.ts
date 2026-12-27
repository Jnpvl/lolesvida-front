import { collectPool, riotGet } from "./client";
import { regionalUrl } from "./routing";
import type { RiotMatch, RiotMatchParticipant, RiotTimeline } from "./types";

const DAY = 86_400;

function trimParticipant(p: RiotMatchParticipant): RiotMatchParticipant {
  return {
    puuid: p.puuid,
    riotIdGameName: p.riotIdGameName,
    riotIdTagline: p.riotIdTagline,
    championId: p.championId,
    championName: p.championName,
    gameEndedInEarlySurrender: p.gameEndedInEarlySurrender,
    kills: p.kills,
    deaths: p.deaths,
    assists: p.assists,
    totalMinionsKilled: p.totalMinionsKilled,
    neutralMinionsKilled: p.neutralMinionsKilled,
    totalDamageDealtToChampions: p.totalDamageDealtToChampions,
    champLevel: p.champLevel,
    win: p.win,
    teamId: p.teamId,
    teamPosition: p.teamPosition,
    individualPosition: p.individualPosition,
    profileIcon: p.profileIcon,
    item0: p.item0,
    item1: p.item1,
    item2: p.item2,
    item3: p.item3,
    item4: p.item4,
    item5: p.item5,
    item6: p.item6,
    summoner1Id: p.summoner1Id,
    summoner2Id: p.summoner2Id,
    perks: {
      styles: p.perks?.styles?.map((style) => ({
        style: style.style,
        selections: style.selections?.map(({ perk }) => ({ perk })),
      })),
    },
  };
}

function trimMatch(raw: RiotMatch): RiotMatch {
  const { info } = raw;
  return {
    metadata: { matchId: raw.metadata.matchId, participants: [] },
    info: {
      gameCreation: info.gameCreation,
      gameDuration: info.gameDuration,
      gameEndTimestamp: info.gameEndTimestamp,
      queueId: info.queueId,
      participants: info.participants.map(trimParticipant),
      teams: info.teams?.map((team) => ({
        teamId: team.teamId,
        bans: team.bans?.map(({ championId }) => ({ championId })),
      })),
    },
  };
}

function trimTimeline(raw: RiotTimeline): RiotTimeline {
  return {
    info: {
      participants: raw.info?.participants,
      frames: raw.info?.frames?.map((frame) => ({
        timestamp: frame.timestamp,
        events: frame.events
          ?.filter(
            (event) =>
              event.type === "SKILL_LEVEL_UP" ||
              (event.type === "ITEM_PURCHASED" && event.timestamp <= 90_000),
          )
          .map(({ type, timestamp, participantId, itemId, skillSlot }) => ({
            type,
            timestamp,
            participantId,
            itemId,
            skillSlot,
          })),
      })),
    },
  };
}

export async function loadMatchIds(
  platform: string,
  puuid: string,
  queue: number,
  count: number,
  ttlSeconds = 60,
): Promise<string[]> {
  return (
    (await riotGet<string[]>(
      regionalUrl(
        platform,
        `/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=${count}&queue=${queue}`,
      ),
      { ttlSeconds, persist: ttlSeconds > 60 },
    )) ?? []
  );
}

/** Newest first. Match ids look like `LA1_1234567890`. */
export function newestFirst(ids: string[]): string[] {
  const order = (id: string) => Number(id.slice(id.indexOf("_") + 1)) || 0;
  return [...new Set(ids)].sort((a, b) => order(b) - order(a));
}

export function loadMatches(platform: string, ids: string[]) {
  return collectPool(ids, (matchId) =>
    riotGet<RiotMatch>(
      regionalUrl(platform, `/lol/match/v5/matches/${encodeURIComponent(matchId)}`),
      { ttlSeconds: 7 * DAY, persist: true, trim: trimMatch },
    ),
  );
}

export function loadTimeline(
  platform: string,
  matchId: string,
): Promise<RiotTimeline | null> {
  return riotGet<RiotTimeline>(
    regionalUrl(
      platform,
      `/lol/match/v5/matches/${encodeURIComponent(matchId)}/timeline`,
    ),
    { ttlSeconds: 7 * DAY, persist: true, trim: trimTimeline },
  );
}

export function isRemake(match: RiotMatch): boolean {
  return match.info.participants.some((p) => p.gameEndedInEarlySurrender);
}
