import { DDRAGON_VERSION } from "../ddragon";
import { CHAMP_BY_KEY, CHAMPS, type CatalogChamp } from "../game-catalog";
import type { PlayerRole } from "../history-types";

export type ChampIndexEntry = {
  id: number;
  key: string;
  name: string;
  role: PlayerRole;
};

type ChampionFile = {
  data: Record<
    string,
    { id: string; key: string; name: string; tags?: string[] }
  >;
};

type RuneFile = Array<{
  id: number;
  key: string;
  name: string;
  slots: Array<{
    runes: Array<{ id: number; key: string; name: string; icon: string }>;
  }>;
}>;

export type RuneInfo = {
  id: number;
  name: string;
  icon: string;
  tree: string;
};

let champById: Map<number, ChampIndexEntry> | null = null;
let champByKey: Map<string, ChampIndexEntry> | null = null;
let runesById: Map<number, RuneInfo> | null = null;
let treesById: Map<number, string> | null = null;

const TAG_ROLE: Record<string, PlayerRole> = {
  Assassin: "Mid",
  Mage: "Mid",
  Marksman: "ADC",
  Support: "Soporte",
  Tank: "Top",
  Fighter: "Top",
};

function roleFromTags(tags: string[] | undefined, fallback: PlayerRole): PlayerRole {
  const tag = tags?.[0];
  return (tag && TAG_ROLE[tag]) || fallback;
}

function seedFromCatalog(): {
  byId: Map<number, ChampIndexEntry>;
  byKey: Map<string, ChampIndexEntry>;
} {
  const byId = new Map<number, ChampIndexEntry>();
  const byKey = new Map<string, ChampIndexEntry>();
  for (const champ of CHAMPS) {
    const entry = {
      id: champ.id,
      key: champ.key,
      name: champ.name,
      role: champ.role,
    };
    byId.set(champ.id, entry);
    byKey.set(champ.key.toLowerCase(), entry);
  }
  return { byId, byKey };
}

export async function loadChampionIndex(): Promise<{
  byId: Map<number, ChampIndexEntry>;
  byKey: Map<string, ChampIndexEntry>;
}> {
  if (champById && champByKey) return { byId: champById, byKey: champByKey };
  const seeded = seedFromCatalog();
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/data/es_MX/champion.json`,
      { next: { revalidate: 86_400 } },
    );
    if (res.ok) {
      const json = (await res.json()) as ChampionFile;
      for (const champ of Object.values(json.data ?? {})) {
        const catalog = CHAMP_BY_KEY[champ.id];
        const entry: ChampIndexEntry = {
          id: Number(champ.key),
          key: champ.id,
          name: champ.name,
          role: catalog?.role ?? roleFromTags(champ.tags, "Mid"),
        };
        seeded.byId.set(entry.id, entry);
        seeded.byKey.set(entry.key.toLowerCase(), entry);
      }
    }
  } catch {
    /* catalog fallback */
  }
  champById = seeded.byId;
  champByKey = seeded.byKey;
  return seeded;
}

export async function champFromId(
  championId: number,
): Promise<ChampIndexEntry> {
  const { byId } = await loadChampionIndex();
  return (
    byId.get(championId) ?? {
      id: championId,
      key: "",
      name: "Campeón",
      role: "Mid",
    }
  );
}

export async function champFromKey(
  key: string,
): Promise<ChampIndexEntry | null> {
  const { byKey } = await loadChampionIndex();
  return byKey.get(key.trim().toLowerCase()) ?? null;
}

export async function loadRuneIndex(): Promise<{
  runes: Map<number, RuneInfo>;
  trees: Map<number, string>;
}> {
  if (runesById && treesById) return { runes: runesById, trees: treesById };
  const runes = new Map<number, RuneInfo>();
  const trees = new Map<number, string>();
  try {
    const res = await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/data/es_MX/runesReforged.json`,
      { next: { revalidate: 86_400 } },
    );
    if (res.ok) {
      const json = (await res.json()) as RuneFile;
      for (const tree of json) {
        trees.set(tree.id, tree.name);
        for (const slot of tree.slots ?? []) {
          for (const rune of slot.runes ?? []) {
            runes.set(rune.id, {
              id: rune.id,
              name: rune.name,
              icon: rune.icon,
              tree: tree.name,
            });
          }
        }
      }
    }
  } catch {
    /* empty rune index */
  }
  runesById = runes;
  treesById = trees;
  return { runes, trees };
}

export function catalogChamp(key: string): CatalogChamp | undefined {
  return CHAMP_BY_KEY[key];
}
