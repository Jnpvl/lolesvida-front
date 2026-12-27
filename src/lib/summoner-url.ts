import { siteUrl } from "./site-url";

/** Build / parse shareable `/summoner/[region]/[gameName]-[tagLine]` paths. */

export function riotIdParts(riotId: string): { gameName: string; tagLine: string } {
  const cleaned = riotId.trim();
  const hash = cleaned.lastIndexOf("#");
  if (hash <= 0 || hash === cleaned.length - 1) {
    throw new Error("Riot ID must look like Name#TAG");
  }
  return {
    gameName: cleaned.slice(0, hash).trim(),
    tagLine: cleaned.slice(hash + 1).trim(),
  };
}

export function isRiotId(value: string): boolean {
  const cleaned = value.trim();
  const hash = cleaned.lastIndexOf("#");
  return (
    cleaned.slice(0, Math.max(0, hash)).trim() !== "" &&
    cleaned.slice(hash + 1).trim() !== ""
  );
}

export function buildSummonerPath(region: string, riotId: string): string {
  const { gameName, tagLine } = riotIdParts(riotId);
  const slug = `${encodeURIComponent(gameName)}-${encodeURIComponent(tagLine)}`;
  return `/summoner/${encodeURIComponent(region.toLowerCase())}/${slug}`;
}

export function parseRiotSlug(riotSlug: string): { gameName: string; tagLine: string } {
  const decoded = decodeURIComponent(riotSlug);
  const dash = decoded.lastIndexOf("-");
  if (dash <= 0 || dash === decoded.length - 1) {
    throw new Error("Invalid summoner slug");
  }
  return {
    gameName: decoded.slice(0, dash),
    tagLine: decoded.slice(dash + 1),
  };
}

export function absoluteSummonerUrl(region: string, riotId: string): string {
  const base = typeof window !== "undefined" ? window.location.origin : siteUrl();
  return `${base}${buildSummonerPath(region, riotId)}`;
}
