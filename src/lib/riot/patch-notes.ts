import type { PatchChange, PatchChangeKind, PatchNotes } from "../patch-types";
import { PATCH_NOTES_URL } from "../patch-types";
import {
  findChampion,
  loadChampionIndex,
  loadItemIndex,
  normalizeName,
  type ChampionIndex,
  type ItemInfo,
} from "./ddragon-index";

const ORIGIN = "https://www.leagueoflegends.com";

export type PatchRelease = {
  version: string;
  title: string;
  url: string;
  publishedAt: string | null;
};

type Blade = {
  type: string;
  items?: Array<{
    title?: string;
    publishedAt?: string;
    action?: { payload?: { url?: string } };
  }>;
  richText?: { body?: string };
};

async function loadBlades(url: string, revalidate: number): Promise<Blade[]> {
  try {
    const res = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const json = html.match(
      /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
    )?.[1];
    if (!json) return [];
    const data = JSON.parse(json) as {
      props?: { pageProps?: { page?: { blades?: Blade[] } } };
    };
    return data.props?.pageProps?.page?.blades ?? [];
  } catch {
    return [];
  }
}

/** Newest official release, or null when Riot's site cannot be read. */
export async function loadPatchRelease(): Promise<PatchRelease | null> {
  const blades = await loadBlades(PATCH_NOTES_URL, 1_800);
  const releases = blades
    .filter((blade) => blade.type === "articleCardGrid")
    .flatMap((blade) => blade.items ?? [])
    .flatMap((item) => {
      const path = item.action?.payload?.url ?? "";
      const version =
        path.match(/patch-(\d+)-(\d+)-notes\/?$/)?.slice(1, 3).join(".") ??
        item.title?.match(/\b(\d+\.\d+)\b/)?.[1];
      if (!version || !path) return [];
      const url = new URL(path, ORIGIN);
      if (url.origin !== ORIGIN) return [];
      return [
        {
          version,
          title: item.title ?? `Notas de la versión ${version}`,
          url: url.toString(),
          publishedAt: item.publishedAt ?? null,
        },
      ];
    });
  releases.sort((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
  );
  return releases[0] ?? null;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rArr: "⇒",
  aacute: "á",
  eacute: "é",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
  ntilde: "ñ",
  iquest: "¿",
  iexcl: "¡",
};

function text(html: string): string {
  return html
    .replace(/<(?:br|\/p|\/li|\/div)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x?[\da-f]+|\w+);/gi, (match, code: string) => {
      if (code[0] !== "#") return ENTITIES[code] ?? match;
      const value =
        code[1].toLowerCase() === "x"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10);
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

type Direction = "up" | "down" | "unknown";

const LOWER_IS_BETTER = /enfriamiento|costo|coste|tiempo de lanzamiento/i;
const AMBIGUOUS = /autoinfligido/i;

function numbers(value: string): number[] {
  return (value.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) =>
    Number(n.replace(",", ".")),
  );
}

function lineDirection(line: string, title: string | null): Direction | null {
  const parts = line.split("⇒");
  if (parts.length < 2) return null;
  const label = `${title ?? ""} ${line.split(":")[0]}`;
  if (parts.length > 2 || AMBIGUOUS.test(label)) return "unknown";
  const colon = parts[0].indexOf(":");
  const before = numbers(colon >= 0 ? parts[0].slice(colon + 1) : parts[0]);
  const after = numbers(parts[1]);
  if (before.length === 0 || after.length < before.length) return "unknown";

  const deltas = before.map((value, index) => after[index] - value);
  let direction: Direction = "unknown";
  if (after.length > before.length) {
    if (deltas.every((delta) => delta === 0)) direction = "up";
  } else if (deltas.some((delta) => delta !== 0)) {
    if (deltas.every((delta) => delta >= 0)) direction = "up";
    else if (deltas.every((delta) => delta <= 0)) direction = "down";
  }
  if (direction === "unknown" || !LOWER_IS_BETTER.test(line.split(":")[0])) {
    return direction;
  }
  return direction === "up" ? "down" : "up";
}

function classify(groups: PatchChange["groups"]): PatchChangeKind {
  const directions = groups
    .flatMap((group) => group.lines.map((line) => lineDirection(line, group.title)))
    .filter((direction): direction is Direction => direction !== null);
  if (directions.length === 0) return "Ajuste";
  if (directions.every((direction) => direction === "up")) return "Buff";
  if (directions.every((direction) => direction === "down")) return "Nerf";
  return "Ajuste";
}

function parseGroups(html: string): PatchChange["groups"] {
  const groups: PatchChange["groups"] = [];
  let current: PatchChange["groups"][number] = { title: null, lines: [] };
  for (const match of html.matchAll(
    /<h4[^>]*>([\s\S]*?)<\/h4>|<li[^>]*>([\s\S]*?)<\/li>/g,
  )) {
    if (match[1] !== undefined) {
      if (current.lines.length > 0) groups.push(current);
      current = { title: text(match[1]) || null, lines: [] };
    } else {
      const line = text(match[2] ?? "");
      if (line) current.lines.push(line);
    }
  }
  if (current.lines.length > 0) groups.push(current);
  return groups;
}

function parseChanges(
  html: string,
  target: PatchChange["target"],
  champions: ChampionIndex | null,
  items: Map<number, ItemInfo>,
): PatchChange[] {
  const headings = [
    ...html.matchAll(
      /<h3[^>]*class="[^"]*change-title[^"]*"[^>]*>([\s\S]*?)<\/h3>/g,
    ),
  ];
  return headings.flatMap((heading, index) => {
    const name = text(heading[1]);
    if (!name) return [];
    const previous = headings[index - 1];
    const lead = html.slice(
      previous ? previous.index + previous[0].length : 0,
      heading.index,
    );
    const body = html.slice(
      heading.index + heading[0].length,
      headings[index + 1]?.index ?? html.length,
    );
    const context = body.match(
      /<blockquote[^>]*class="[^"]*context[^"]*"[^>]*>([\s\S]*?)<\/blockquote>/,
    )?.[1];
    const groups = parseGroups(body);
    const iconKey = [...lead.matchAll(/img\/champion\/(\w+)\.png/g)].at(-1)?.[1];
    const champion = champions
      ? (findChampion(champions, iconKey ?? "") ?? findChampion(champions, name))
      : null;
    const item = [...items.values()].find(
      (row) => normalizeName(row.name) === normalizeName(name),
    );
    return [
      {
        id: `${target}-${index}-${normalizeName(name)}`,
        target,
        name,
        championKey:
          target === "champion" ? (champion?.key ?? iconKey ?? null) : null,
        itemId: target === "item" ? (item?.id ?? null) : null,
        kind: classify(groups),
        context: context ? text(context) : null,
        groups,
      },
    ];
  });
}

/** Official notes for the newest patch, or null when they cannot be read. */
export async function loadPatchNotes(): Promise<PatchNotes | null> {
  const release = await loadPatchRelease();
  if (!release) return null;
  const [blades, champions, items] = await Promise.all([
    loadBlades(release.url, 3_600),
    loadChampionIndex(),
    loadItemIndex(),
  ]);
  const html = blades.find((blade) => blade.type === "patchNotesRichText")
    ?.richText?.body;
  if (!html) return null;

  const headers = [
    ...html.matchAll(/<h2[^>]*\bid="patch-([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g),
  ];
  const sections = headers.map((header, index) => ({
    id: header[1],
    title: text(header[2]),
    html: html.slice(
      header.index + header[0].length,
      headers[index + 1]?.index ?? html.length,
    ),
  }));
  const changes = sections.flatMap((section) => {
    if (section.id === "champions") {
      return parseChanges(section.html, "champion", champions, items);
    }
    if (section.id === "items") {
      return parseChanges(section.html, "item", champions, items);
    }
    return [];
  });

  return {
    ...release,
    changes,
    otherSections: sections
      .filter(
        (section) =>
          section.title && section.id !== "champions" && section.id !== "items",
      )
      .map(({ id, title }) => ({ id, title })),
  };
}
