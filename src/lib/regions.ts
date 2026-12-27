/** Compact region selector used in the header (platform → label). */
export const SEARCH_REGIONS: { value: string; label: string }[] = [
  { value: "la1", label: "LAN" },
  { value: "la2", label: "LAS" },
  { value: "na1", label: "NA" },
  { value: "euw1", label: "EUW" },
  { value: "br1", label: "BR" },
  { value: "kr", label: "KR" },
];

const LABEL_BY_PLATFORM: Record<string, string> = {
  la1: "LAN",
  lan1: "LAN",
  la2: "LAS",
  las1: "LAS",
  na1: "NA",
  euw1: "EUW",
  eun1: "EUNE",
  br1: "BR",
  kr: "KR",
  jp1: "JP",
  oc1: "OCE",
  tr1: "TR",
  ru: "RU",
  ph2: "PH",
  sg2: "SG",
  th2: "TH",
  tw2: "TW",
  vn2: "VN",
};

export function regionLabel(platform: string): string {
  const key = platform.trim().toLowerCase();
  return LABEL_BY_PLATFORM[key] ?? platform.toUpperCase();
}

/** Accepts a platform id (`la1`) or its label (`LAN`); null when unsupported. */
export function parsePlatform(input: string): string | null {
  const raw = input.trim().toLowerCase();
  const match = SEARCH_REGIONS.find(
    (region) => region.value === raw || region.label.toLowerCase() === raw,
  );
  return match?.value ?? null;
}
