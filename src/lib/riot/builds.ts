import type { BuildsPayload, ChallengerBuild } from "../builds-types";
import { resolveChampionKey } from "../champion-path";
import type { SkillLetter } from "../champion-detail";
import { runeIconUrl, spellIconUrl } from "../ddragon";
import { canUseRiot, mapPool, riotGet, riotKeyState } from "./client";
import { champFromKey, loadChampionIndex, loadRuneIndex } from "./ddragon-index";
import { isRiotAuthError } from "./errors";
import { platformUrl, regionalUrl } from "./routing";
import { BOOTS_IDS, STARTER_HINT_IDS, TRINKET_IDS, spellKeyFromId } from "./spells";
import type {
  RiotLeagueList,
  RiotMatch,
  RiotMatchParticipant,
  RiotSummoner,
  RiotTimeline,
} from "./types";

export type { BuildsPayload, ChallengerBuild };

const PLATFORM: Record<string, string> = {
  kr: "kr",
  KR: "kr",
  la1: "la1",
  LAN: "la1",
  lan: "la1",
  na1: "na1",
  euw1: "euw1",
  br1: "br1",
  la2: "la2",
};

const SKILL: Record<number, SkillLetter> = { 1: "Q", 2: "W", 3: "E", 4: "R" };

function regionPlatform(input: string | null): string {
  const raw = (input ?? "kr").trim();
  return PLATFORM[raw] ?? PLATFORM[raw.toLowerCase()] ?? "kr";
}

function emptyPayload(
  championKey: string,
  championName: string,
  region: string,
  notice: string,
): BuildsPayload {
  return {
    championKey,
    championName,
    region,
    usingMockData: true,
    dataSource: "mock",
    keyState: riotKeyState() === "expired" ? "expired" : "pending",
    sampledGames: 0,
    builds: [],
    notice,
  };
}

function endItems(player: RiotMatchParticipant): number[] {
  return [player.item0, player.item1, player.item2, player.item3, player.item4, player.item5].filter(
    (id) => id > 0 && !TRINKET_IDS.has(id),
  );
}

function participantIdOf(timeline: RiotTimeline, puuid: string): number | null {
  const row = timeline.info?.participants?.find((p) => p.puuid === puuid);
  return row?.participantId ?? null;
}

function startersFromTimeline(
  timeline: RiotTimeline,
  participantId: number,
): number[] {
  const bought: number[] = [];
  for (const frame of timeline.info?.frames ?? []) {
    for (const event of frame.events ?? []) {
      if (event.type !== "ITEM_PURCHASED") continue;
      if (event.participantId !== participantId) continue;
      if (event.timestamp > 90_000) continue;
      const id = event.itemId ?? 0;
      if (id > 0 && !TRINKET_IDS.has(id)) bought.push(id);
    }
  }
  const starters = bought.filter((id) => STARTER_HINT_IDS.has(id) || id < 1500);
  return (starters.length > 0 ? starters : bought).slice(0, 4);
}

function skillOrderFromTimeline(
  timeline: RiotTimeline,
  participantId: number,
): SkillLetter[] {
  const order: SkillLetter[] = [];
  for (const frame of timeline.info?.frames ?? []) {
    for (const event of frame.events ?? []) {
      if (event.type !== "SKILL_LEVEL_UP") continue;
      if (event.participantId !== participantId) continue;
      const letter = SKILL[event.skillSlot ?? 0];
      if (letter) order.push(letter);
    }
  }
  return order.slice(0, 15);
}

function skillPriority(order: SkillLetter[]): string {
  const counts: Record<SkillLetter, number> = { Q: 0, W: 0, E: 0, R: 0 };
  for (const letter of order) {
    if (letter !== "R") counts[letter] += 1;
  }
  return (["Q", "W", "E"] as SkillLetter[])
    .sort((a, b) => counts[b] - counts[a])
    .join(" > ");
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

export async function loadBuildsPayload(
  slug: string,
  regionInput: string | null,
): Promise<BuildsPayload> {
  const platform = regionPlatform(regionInput);
  const catalogKey = resolveChampionKey(slug) ?? slug;
  const champ = await champFromKey(catalogKey);
  const championKey = champ?.key ?? catalogKey;
  const championName = champ?.name ?? catalogKey;

  if (!canUseRiot()) {
    return emptyPayload(
      championKey,
      championName,
      platform,
      "El catálogo base se mantiene.",
    );
  }

  try {
    const league = await riotGet<RiotLeagueList>(
      platformUrl(
        platform,
        `/lol/league/v4/challengerleagues/by-queue/RANKED_SOLO_5x5`,
      ),
      { ttlSeconds: 180 },
    );
    const top = [...(league?.entries ?? [])]
      .sort((a, b) => b.leaguePoints - a.leaguePoints)
      .slice(0, 10);

    const puuids = (
      await mapPool(top, (entry) => resolvePuuid(platform, entry))
    ).filter((id): id is string => Boolean(id));

    const idLists = await mapPool(puuids, async (puuid) => {
      try {
        return (
          (await riotGet<string[]>(
            regionalUrl(
              platform,
              `/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=5&queue=420`,
            ),
            { ttlSeconds: 120 },
          )) ?? []
        );
      } catch {
        return [] as string[];
      }
    });

    const uniqueIds = [...new Set(idLists.flat())].slice(0, 36);
    const matches = (
      await mapPool(uniqueIds, async (matchId) => {
        try {
          return await riotGet<RiotMatch>(
            regionalUrl(
              platform,
              `/lol/match/v5/matches/${encodeURIComponent(matchId)}`,
            ),
            { ttlSeconds: 3600 },
          );
        } catch {
          return null;
        }
      })
    ).filter((row): row is RiotMatch => Boolean(row));

    const { byId } = await loadChampionIndex();
    const targetId =
      champ?.id ??
      [...byId.values()].find((row) => row.key === championKey)?.id;

    type Sample = {
      win: boolean;
      player: RiotMatchParticipant;
      matchId: string;
    };
    const samples: Sample[] = [];
    for (const match of matches) {
      for (const player of match.info.participants) {
        if (targetId && player.championId !== targetId) continue;
        if (!targetId && player.championName !== championKey) continue;
        samples.push({
          win: player.win,
          player,
          matchId: match.metadata.matchId,
        });
      }
    }

    const winning = samples.filter((row) => row.win).slice(0, 12);
    const timelines = await mapPool(winning, async (sample) => {
      try {
        const timeline = await riotGet<RiotTimeline>(
          regionalUrl(
            platform,
            `/lol/match/v5/matches/${encodeURIComponent(sample.matchId)}/timeline`,
          ),
          { ttlSeconds: 3600 },
        );
        return { sample, timeline };
      } catch {
        return { sample, timeline: null };
      }
    });

    const { runes, trees } = await loadRuneIndex();

    type Acc = {
      starters: number[];
      boots: number;
      core: number[];
      primaryTree: string;
      secondaryTree: string;
      keystoneId: number;
      primaryIds: number[];
      secondaryIds: number[];
      spells: [string, string];
      skillOrder: SkillLetter[];
      games: number;
      wins: number;
    };
    const groups = new Map<string, Acc>();

    const timelineByMatch = new Map(
      timelines.map((row) => [row.sample.matchId + row.sample.player.puuid, row.timeline]),
    );

    for (const sample of samples) {
      const items = endItems(sample.player);
      const boots = items.find((id) => BOOTS_IDS.has(id)) ?? 0;
      const core = items.filter((id) => id !== boots).slice(0, 3);
      const styles = sample.player.perks?.styles ?? [];
      const primary = styles[0];
      const secondary = styles[1];
      const keystoneId = primary?.selections?.[0]?.perk ?? 0;
      const primaryIds = (primary?.selections ?? []).slice(1).map((s) => s.perk);
      const secondaryIds = (secondary?.selections ?? []).map((s) => s.perk);
      const spells: [string, string] = [
        spellKeyFromId(sample.player.summoner1Id),
        spellKeyFromId(sample.player.summoner2Id),
      ];

      const timeline = timelineByMatch.get(sample.matchId + sample.player.puuid);
      const pid = timeline ? participantIdOf(timeline, sample.player.puuid) : null;
      const starters =
        timeline && pid
          ? startersFromTimeline(timeline, pid)
          : items.filter((id) => STARTER_HINT_IDS.has(id)).slice(0, 3);
      const skillOrder =
        timeline && pid ? skillOrderFromTimeline(timeline, pid) : [];

      const signature = [
        boots,
        core.join("-"),
        keystoneId,
        spells.join("-"),
      ].join("|");

      const current = groups.get(signature) ?? {
        starters,
        boots,
        core,
        primaryTree: trees.get(primary?.style ?? 0) ?? "",
        secondaryTree: trees.get(secondary?.style ?? 0) ?? "",
        keystoneId,
        primaryIds,
        secondaryIds,
        spells,
        skillOrder,
        games: 0,
        wins: 0,
      };
      current.games += 1;
      if (sample.win) current.wins += 1;
      if (current.skillOrder.length === 0 && skillOrder.length > 0) {
        current.skillOrder = skillOrder;
      }
      if (current.starters.length === 0 && starters.length > 0) {
        current.starters = starters;
      }
      groups.set(signature, current);
    }

    const builds: ChallengerBuild[] = [...groups.values()]
      .sort((a, b) => b.wins - a.wins || b.games - a.games)
      .slice(0, 3)
      .map((row) => {
        const keystone = runes.get(row.keystoneId);
        return {
          starters: row.starters,
          boots: row.boots,
          core: row.core,
          primaryTree: row.primaryTree,
          secondaryTree: row.secondaryTree,
          keystone: {
            name: keystone?.name ?? "Runa",
            iconUrl: keystone ? runeIconUrl(keystone.icon) : "",
          },
          primaryRunes: row.primaryIds.map((id) => {
            const rune = runes.get(id);
            return {
              name: rune?.name ?? "Runa",
              iconUrl: rune ? runeIconUrl(rune.icon) : "",
            };
          }),
          secondaryRunes: row.secondaryIds.map((id) => {
            const rune = runes.get(id);
            return {
              name: rune?.name ?? "Runa",
              iconUrl: rune ? runeIconUrl(rune.icon) : "",
            };
          }),
          spells: row.spells,
          summonerIcons: [spellIconUrl(row.spells[0]), spellIconUrl(row.spells[1])],
          skillOrder: row.skillOrder,
          skillPriority: skillPriority(row.skillOrder) || "—",
          games: row.games,
          wins: row.wins,
          winrate:
            row.games > 0 ? Math.round((row.wins / row.games) * 1000) / 10 : 0,
        };
      });

    return {
      championKey,
      championName,
      region: platform,
      usingMockData: false,
      dataSource: "riot",
      keyState: "live",
      sampledGames: samples.length,
      builds,
      notice:
        samples.length === 0
          ? "No hubo partidas recientes de este campeón en la muestra de Retadores."
          : undefined,
    };
  } catch (err) {
    if (isRiotAuthError(err)) {
      return emptyPayload(
        championKey,
        championName,
        platform,
        "El catálogo base se mantiene.",
      );
    }
    throw err;
  }
}

