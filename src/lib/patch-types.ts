export const PATCH_NOTES_URL =
  "https://www.leagueoflegends.com/es-mx/news/tags/patch-notes/";

/** Computed by lolesvida from the before/after numbers. Riot publishes no label. */
export type PatchChangeKind = "Buff" | "Nerf" | "Ajuste";

export type PatchChange = {
  id: string;
  target: "champion" | "item";
  name: string;
  championKey: string | null;
  itemId: number | null;
  kind: PatchChangeKind;
  /** Riot's own explanation. */
  context: string | null;
  groups: Array<{ title: string | null; lines: string[] }>;
};

export type PatchNotes = {
  version: string;
  title: string;
  url: string;
  publishedAt: string | null;
  changes: PatchChange[];
  otherSections: Array<{ id: string; title: string }>;
};
