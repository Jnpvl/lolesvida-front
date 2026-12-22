/** Riot platform and regional routing. Never import this from client components. */

const REGIONAL_BY_PLATFORM: Record<string, "americas" | "asia" | "europe" | "sea"> =
  {
    br1: "americas",
    la1: "americas",
    la2: "americas",
    na1: "americas",
    oc1: "americas",
    kr: "asia",
    jp1: "asia",
    eun1: "europe",
    euw1: "europe",
    tr1: "europe",
    ru: "europe",
    me1: "europe",
    ph2: "sea",
    sg2: "sea",
    th2: "sea",
    tw2: "sea",
    vn2: "sea",
  };

export function platformHost(platform: string): string {
  return `${platform.trim().toLowerCase()}.api.riotgames.com`;
}

export function regionalRoute(
  platform: string,
): "americas" | "asia" | "europe" | "sea" {
  return REGIONAL_BY_PLATFORM[platform.trim().toLowerCase()] ?? "americas";
}

export function regionalHost(platform: string): string {
  return `${regionalRoute(platform)}.api.riotgames.com`;
}

export function platformUrl(platform: string, path: string): string {
  return `https://${platformHost(platform)}${path}`;
}

export function regionalUrl(platform: string, path: string): string {
  return `https://${regionalHost(platform)}${path}`;
}
