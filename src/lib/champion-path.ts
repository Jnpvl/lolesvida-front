export function championPath(championKey: string): string {
  return `/champion/${encodeURIComponent(championKey.toLowerCase())}`;
}
