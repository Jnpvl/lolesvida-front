import type {
  BuildItem,
  BuildRune,
  BuildsPayload,
  ChallengerBuild,
  ChampionMatchup,
  SkillLetter,
} from "../builds-types";
import { runeIconUrl } from "../ddragon";
import { itemsOf } from "./analysis";
import { bansOf, loadChallengerSample } from "./challenger-sample";
import { assertRiotKey, collectPool } from "./client";
import {
  findChampion,
  loadChampionIndex,
  loadItemIndex,
  loadRuneIndex,
} from "./ddragon-index";
import { RiotHttpError } from "./errors";
import { loadTimeline } from "./matches";
import { spellKeyFromId, TRINKET_IDS } from "./spells";
import type { RiotMatchParticipant, RiotTimeline } from "./types";

const SKILL: Record<number, SkillLetter> = { 1: "Q", 2: "W", 3: "E", 4: "R" };
const MAX_TIMELINES = 8;
const MAX_BUILDS = 3;
const MIN_MATCHUP_GAMES = 2;

type Sample = { matchId: string; player: RiotMatchParticipant };

function playerEvents(timeline: RiotTimeline, puuid: string) {
  const participantId = timeline.info?.participants?.find(
    (row) => row.puuid === puuid,
  )?.participantId;
  if (!participantId) return [];
  return (timeline.info?.frames ?? [])
    .flatMap((frame) => frame.events ?? [])
    .filter((event) => event.participantId === participantId);
}

function skillPriority(order: SkillLetter[]): string | null {
  if (order.length === 0) return null;
  const points = (letter: SkillLetter) =>
    order.filter((step) => step === letter).length;
  return (["Q", "W", "E"] as SkillLetter[])
    .sort((a, b) => points(b) - points(a))
    .join(" > ");
}

export async function loadBuildsPayload(
  slug: string,
  platform: string,
): Promise<BuildsPayload> {
  assertRiotKey();
  const champions = await loadChampionIndex();
  if (!champions) {
    throw new RiotHttpError(
      "Data Dragon no respondió.",
      502,
      "catalog_unavailable",
    );
  }
  const champ = findChampion(champions, slug);
  if (!champ) {
    throw new RiotHttpError("Campeón no encontrado.", 404, "invalid_champion");
  }

  const [{ matches, info }, { runes, trees }, itemIndex] = await Promise.all([
    loadChallengerSample(platform),
    loadRuneIndex(),
    loadItemIndex(),
  ]);

  const samples: Sample[] = [];
  const lanes = new Map<number, { games: number; wins: number }>();
  for (const match of matches) {
    for (const player of match.info.participants) {
      if (player.championId !== champ.id) continue;
      samples.push({ matchId: match.metadata.matchId, player });
      const rival = match.info.participants.find(
        (other) =>
          other.teamId !== player.teamId &&
          other.teamPosition &&
          other.teamPosition === player.teamPosition,
      );
      if (!rival) continue;
      const lane = lanes.get(rival.championId) ?? { games: 0, wins: 0 };
      lane.games += 1;
      if (player.win) lane.wins += 1;
      lanes.set(rival.championId, lane);
    }
  }

  const groups = new Map<string, Sample[]>();
  for (const sample of samples) {
    const { player } = sample;
    const items = itemsOf(player);
    const signature = [
      items.slice(0, 3).join("-"),
      player.perks?.styles?.[0]?.selections?.[0]?.perk ?? 0,
      [player.summoner1Id, player.summoner2Id].sort().join("-"),
    ].join("|");
    groups.set(signature, [...(groups.get(signature) ?? []), sample]);
  }
  const winsOf = (rows: Sample[]) => rows.filter((row) => row.player.win).length;
  const best = [...groups.values()]
    .sort((a, b) => b.length - a.length || winsOf(b) - winsOf(a))
    .slice(0, MAX_BUILDS)
    .map((rows) => ({ rows, lead: rows.find((row) => row.player.win) ?? rows[0] }));

  // Starting items and skill order are a bonus: without them the build still holds.
  const timelines = new Map<string, RiotTimeline>();
  await collectPool(best.slice(0, MAX_TIMELINES), async ({ lead }) => {
    const timeline = await loadTimeline(platform, lead.matchId);
    if (timeline) timelines.set(lead.matchId, timeline);
    return timeline;
  }).catch(() => null);

  const toItem = (id: number): BuildItem => ({
    id,
    name: itemIndex.get(id)?.name ?? `Objeto ${id}`,
  });
  const toRunes = (ids: number[]): BuildRune[] =>
    ids.flatMap((id) => {
      const rune = runes.get(id);
      return rune ? [{ name: rune.name, iconUrl: runeIconUrl(rune.icon) }] : [];
    });

  const builds = best.map(({ rows, lead }): ChallengerBuild => {
    const { player } = lead;
    const timeline = timelines.get(lead.matchId);
    const events = timeline ? playerEvents(timeline, player.puuid) : [];
    const starters = events
      .filter((event) => event.type === "ITEM_PURCHASED")
      .map((event) => event.itemId ?? 0)
      .filter((id) => id > 0 && !TRINKET_IDS.has(id));
    const skillOrder = events
      .filter((event) => event.type === "SKILL_LEVEL_UP")
      .flatMap((event) => SKILL[event.skillSlot ?? 0] ?? []);
    const items = itemsOf(player);
    const boots = items.find((id) => itemIndex.get(id)?.isBoots);
    const [primary, secondary] = player.perks?.styles ?? [];
    const primaryIds = (primary?.selections ?? []).map((row) => row.perk);
    return {
      starters: starters.map(toItem),
      boots: boots ? toItem(boots) : null,
      items: items.filter((id) => id !== boots).map(toItem),
      primaryTree: trees.get(primary?.style ?? 0) ?? "",
      secondaryTree: trees.get(secondary?.style ?? 0) ?? "",
      keystone: toRunes(primaryIds.slice(0, 1))[0] ?? null,
      primaryRunes: toRunes(primaryIds.slice(1)),
      secondaryRunes: toRunes(
        (secondary?.selections ?? []).map((row) => row.perk),
      ),
      spells: [
        spellKeyFromId(player.summoner1Id),
        spellKeyFromId(player.summoner2Id),
      ],
      skillOrder: skillOrder.slice(0, 18),
      skillPriority: skillPriority(skillOrder),
      games: rows.length,
      wins: winsOf(rows),
    };
  });

  const matchups: ChampionMatchup[] = [...lanes.entries()]
    .flatMap(([championId, lane]) => {
      const rival = champions.byId.get(championId);
      return rival && lane.games >= MIN_MATCHUP_GAMES
        ? [{ championKey: rival.key, championName: rival.name, ...lane }]
        : [];
    })
    .sort((a, b) => b.games - a.games || a.wins - b.wins)
    .slice(0, 6);

  return {
    championKey: champ.key,
    championName: champ.name,
    sample: info,
    games: samples.length,
    wins: winsOf(samples),
    bans: matches.filter((match) => bansOf(match).has(champ.id)).length,
    builds,
    matchups,
  };
}
