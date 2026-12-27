import {
  PROFILE_MATCHES,
  type MatchHistoryMatch,
  type MatchQueue,
} from "./history-types";
import { kdaRatio, winrateOf } from "./stats";
import { bestWinStreak } from "./sessions";

export type ChallengeMetric =
  | "wins"
  | "games"
  | "winStreak"
  | "winrate"
  | "kda"
  | "csPerMin"
  | "avgDeaths";

type MetricInfo = {
  label: string;
  unit: string;
  /** Averages need a few games before they can count as done. */
  average: boolean;
  step: number;
  max: number;
};

export const METRICS: Record<ChallengeMetric, MetricInfo> = {
  wins: { label: "Victorias", unit: "victorias", average: false, step: 1, max: PROFILE_MATCHES },
  games: { label: "Partidas jugadas", unit: "partidas", average: false, step: 1, max: PROFILE_MATCHES },
  winStreak: { label: "Victorias seguidas", unit: "seguidas", average: false, step: 1, max: PROFILE_MATCHES },
  winrate: { label: "Winrate mínimo", unit: "%", average: true, step: 1, max: 100 },
  kda: { label: "KDA mínimo", unit: "KDA", average: true, step: 0.1, max: 20 },
  csPerMin: { label: "CS/min mínimo", unit: "CS/min", average: true, step: 0.1, max: 15 },
  avgDeaths: { label: "Muertes por partida, máximo", unit: "muertes", average: true, step: 0.1, max: 20 },
};

/** `created` counts matches finished after the reto was created. */
export const WINDOWS = ["created", "10", "20"] as const;
export type ChallengeWindow = (typeof WINDOWS)[number];

export const MIN_AVERAGE_GAMES = 5;

export type CustomChallengeInput = {
  name: string;
  metric: ChallengeMetric;
  target: number;
  queue: MatchQueue | "all";
  /** Data Dragon key, or empty for any champion. */
  championKey: string;
  window: ChallengeWindow;
};

export type CustomChallenge = CustomChallengeInput & {
  id: string;
  createdAt: number;
};

export type ChallengeProgress = {
  games: number;
  value: number;
  percent: number;
  completed: boolean;
};

const KEY = "lolesvida.customChallenges";
const MAX_PER_PROFILE = 20;

type Store = Record<string, CustomChallenge[]>;

function profileKey(riotId: string, region: string): string {
  return `${region}|${riotId}`.toLowerCase();
}

function isChallenge(value: unknown): value is CustomChallenge {
  const row = value as Partial<CustomChallenge> | null;
  return (
    typeof row?.id === "string" &&
    typeof row.name === "string" &&
    typeof row.createdAt === "number" &&
    typeof row.target === "number" &&
    row.target > 0 &&
    typeof row.queue === "string" &&
    typeof row.championKey === "string" &&
    String(row.metric) in METRICS &&
    WINDOWS.includes(row.window as ChallengeWindow)
  );
}

/** Retos saved when profiles loaded 55 matches may still use a 50-match window. */
function withCurrentWindow(value: unknown): unknown {
  const row = value as { window?: unknown } | null;
  return row?.window === "50" ? { ...row, window: "20" } : value;
}

function loadStore(): Store {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Store)
      : {};
  } catch {
    return {};
  }
}

export function loadChallenges(riotId: string, region: string): CustomChallenge[] {
  const rows: unknown = loadStore()[profileKey(riotId, region)];
  return Array.isArray(rows) ? rows.map(withCurrentWindow).filter(isChallenge) : [];
}

/** False when the browser refused to store them. */
export function saveChallenges(
  riotId: string,
  region: string,
  challenges: CustomChallenge[],
): boolean {
  const store = loadStore();
  const key = profileKey(riotId, region);
  if (challenges.length > 0) store[key] = challenges.slice(0, MAX_PER_PROFILE);
  else delete store[key];
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function canAddChallenge(challenges: CustomChallenge[]): boolean {
  return challenges.length < MAX_PER_PROFILE;
}

function measure(metric: ChallengeMetric, rows: MatchHistoryMatch[]): number {
  if (rows.length === 0) return 0;
  const sum = (pick: (match: MatchHistoryMatch) => number) =>
    rows.reduce((total, match) => total + pick(match), 0);
  const wins = rows.filter((match) => match.win).length;
  const oneDecimal = (value: number) => Math.round(value * 10) / 10;
  switch (metric) {
    case "wins":
      return wins;
    case "games":
      return rows.length;
    case "winStreak":
      return bestWinStreak([...rows].reverse());
    case "winrate":
      return winrateOf(wins, rows.length - wins);
    case "kda":
      return kdaRatio(
        sum((match) => match.kills),
        sum((match) => match.deaths),
        sum((match) => match.assists),
      );
    case "csPerMin":
      return oneDecimal(sum((match) => match.csPerMin) / rows.length);
    case "avgDeaths":
      return oneDecimal(sum((match) => match.deaths) / rows.length);
  }
}

/** `matches` must be newest first. Remakes never count. */
export function challengeProgress(
  challenge: CustomChallenge,
  matches: MatchHistoryMatch[],
): ChallengeProgress {
  const eligible = matches.filter(
    (match) =>
      !match.remake &&
      (challenge.queue === "all" || match.queue === challenge.queue) &&
      (!challenge.championKey || match.championKey === challenge.championKey),
  );
  const rows =
    challenge.window === "created"
      ? eligible.filter((match) => Date.parse(match.playedAt) > challenge.createdAt)
      : eligible.slice(0, Number(challenge.window));

  const value = measure(challenge.metric, rows);
  const { average } = METRICS[challenge.metric];
  const lowerIsBetter = challenge.metric === "avgDeaths";
  const reached = lowerIsBetter
    ? value <= challenge.target
    : value >= challenge.target;
  const ratio =
    rows.length === 0
      ? 0
      : lowerIsBetter
        ? reached
          ? 1
          : challenge.target / value
        : value / challenge.target;
  const sample = average ? Math.min(1, rows.length / MIN_AVERAGE_GAMES) : 1;
  return {
    games: rows.length,
    value,
    percent: Math.floor(Math.min(1, ratio) * sample * 100),
    completed: rows.length > 0 && reached && sample === 1,
  };
}
