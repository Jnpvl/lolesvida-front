const TILT_LABELS = {
  calm: "Estable",
  warming: "En alerta",
  tilted: "En tilt",
} as const;

const VERDICT_LABELS = {
  helps: "Te favorece",
  hurts: "Te perjudica",
  mixed: "Mixto",
  neutral: "Neutral",
} as const;

const TIER_ES: Record<string, string> = {
  IRON: "Hierro",
  BRONZE: "Bronce",
  SILVER: "Plata",
  GOLD: "Oro",
  PLATINUM: "Platino",
  EMERALD: "Esmeralda",
  DIAMOND: "Diamante",
  MASTER: "Maestro",
  GRANDMASTER: "Gran maestro",
  CHALLENGER: "Retador",
};

export type TiltIndicator = keyof typeof TILT_LABELS;
export type PatchVerdict = keyof typeof VERDICT_LABELS;

export function tiltLabel(indicator: string): string {
  return TILT_LABELS[indicator as TiltIndicator] ?? indicator;
}

export function verdictLabel(verdict: string): string {
  return VERDICT_LABELS[verdict as PatchVerdict] ?? verdict;
}

export function challengeTierEs(level: string | null | undefined): string {
  if (!level) return "";
  const key = level.trim().toUpperCase().replace(/\s+/g, "");
  return TIER_ES[key] ?? level;
}

/** Natural Spanish label for an official challenge tier, e.g. `Retos · Oro`. */
export function retosLabel(level: string | null | undefined): string {
  const tier = challengeTierEs(level);
  return tier ? `Retos · ${tier}` : "Retos";
}

export function localizeTierWords(text: string): string {
  return text.replace(
    /\b(IRON|BRONZE|SILVER|GOLD|PLATINUM|EMERALD|DIAMOND|MASTER|GRANDMASTER|CHALLENGER)\b/gi,
    (match) => TIER_ES[match.toUpperCase()] ?? match,
  );
}
