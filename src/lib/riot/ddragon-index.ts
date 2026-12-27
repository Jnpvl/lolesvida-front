import { DDRAGON_DATA } from "../ddragon";

export type ChampIndexEntry = {
  id: number;
  key: string;
  name: string;
};

export type ChampionIndex = {
  byId: Map<number, ChampIndexEntry>;
  list: ChampIndexEntry[];
};

type ChampionFile = {
  data: Record<string, { id: string; key: string; name: string }>;
};

type ChampionDetailFile = {
  data: Record<
    string,
    {
      id: string;
      name: string;
      title: string;
      tags?: string[];
      passive: { name: string; description: string; image: { full: string } };
      spells: Array<{
        id: string;
        name: string;
        description: string;
        image: { full: string };
      }>;
    }
  >;
};

type RuneFile = Array<{
  id: number;
  name: string;
  slots: Array<{
    runes: Array<{ id: number; name: string; icon: string }>;
  }>;
}>;

type ItemFile = { data: Record<string, { name: string; tags?: string[] }> };

export type RuneInfo = { id: number; name: string; icon: string };
export type ItemInfo = { id: number; name: string; isBoots: boolean };

export type ChampionProfile = {
  key: string;
  name: string;
  title: string;
  tags: string[];
  abilities: Array<{
    slot: "Pasiva" | "Q" | "W" | "E" | "R";
    name: string;
    description: string;
    group: "passive" | "spell";
    image: string;
  }>;
};

async function dataDragon<T>(file: string): Promise<T | null> {
  try {
    const res = await fetch(`${DDRAGON_DATA}/${file}`, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

let champions: ChampionIndex | null = null;

/** Null when Data Dragon is unreachable; a failure is never memoized. */
export async function loadChampionIndex(): Promise<ChampionIndex | null> {
  if (champions) return champions;
  const json = await dataDragon<ChampionFile>("champion.json");
  if (!json) return null;
  const list = Object.values(json.data)
    .map((champ) => ({
      id: Number(champ.key),
      key: champ.id,
      name: champ.name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  champions = { list, byId: new Map(list.map((champ) => [champ.id, champ])) };
  return champions;
}

/** For match data, where Riot already sends a usable champion name. */
export async function championsById(): Promise<Map<number, ChampIndexEntry>> {
  return (await loadChampionIndex())?.byId ?? new Map();
}

export function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[^\p{Letter}\p{Number}]/gu, "")
    .toLowerCase();
}

export function findChampion(
  index: ChampionIndex,
  slug: string,
): ChampIndexEntry | null {
  const wanted = normalizeName(slug);
  if (!wanted) return null;
  return (
    index.list.find(
      (champ) =>
        normalizeName(champ.key) === wanted ||
        normalizeName(champ.name) === wanted,
    ) ?? null
  );
}

function plainText(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function loadChampionProfile(
  key: string,
): Promise<ChampionProfile | null> {
  const json = await dataDragon<ChampionDetailFile>(`champion/${key}.json`);
  const champ = json?.data[key];
  if (!champ) return null;
  const slots = ["Q", "W", "E", "R"] as const;
  return {
    key: champ.id,
    name: champ.name,
    title: champ.title,
    tags: champ.tags ?? [],
    abilities: [
      {
        slot: "Pasiva",
        name: champ.passive.name,
        description: plainText(champ.passive.description),
        group: "passive",
        image: champ.passive.image.full,
      },
      ...champ.spells.slice(0, 4).map((spell, index) => ({
        slot: slots[index],
        name: spell.name,
        description: plainText(spell.description),
        group: "spell" as const,
        image: spell.image.full,
      })),
    ],
  };
}

let runeIndex: { runes: Map<number, RuneInfo>; trees: Map<number, string> } | null =
  null;

export async function loadRuneIndex(): Promise<{
  runes: Map<number, RuneInfo>;
  trees: Map<number, string>;
}> {
  if (runeIndex) return runeIndex;
  const json = await dataDragon<RuneFile>("runesReforged.json");
  const runes = new Map<number, RuneInfo>();
  const trees = new Map<number, string>();
  for (const tree of json ?? []) {
    trees.set(tree.id, tree.name);
    for (const rune of tree.slots.flatMap((slot) => slot.runes)) {
      runes.set(rune.id, { id: rune.id, name: rune.name, icon: rune.icon });
    }
  }
  if (json) runeIndex = { runes, trees };
  return { runes, trees };
}

let items: Map<number, ItemInfo> | null = null;

export async function loadItemIndex(): Promise<Map<number, ItemInfo>> {
  if (items) return items;
  const json = await dataDragon<ItemFile>("item.json");
  const map = new Map<number, ItemInfo>();
  for (const [id, item] of Object.entries(json?.data ?? {})) {
    map.set(Number(id), {
      id: Number(id),
      name: plainText(item.name),
      isBoots: item.tags?.includes("Boots") ?? false,
    });
  }
  if (json) items = map;
  return map;
}
