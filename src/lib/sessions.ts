import type { MatchHistoryMatch } from "./history-types";

/** A longer pause between two matches starts a new session. */
const SESSION_GAP_MS = 45 * 60_000;

/** Oldest first, both between and within sessions. Remakes are left out. */
export function sessionsOf(matches: MatchHistoryMatch[]): MatchHistoryMatch[][] {
  const chronological = matches
    .filter((match) => !match.remake)
    .sort((a, b) => Date.parse(a.playedAt) - Date.parse(b.playedAt));
  const sessions: MatchHistoryMatch[][] = [];
  for (const match of chronological) {
    const current = sessions.at(-1);
    const previous = current?.at(-1);
    const startedAt = Date.parse(match.playedAt) - match.durationSeconds * 1000;
    if (
      current &&
      previous &&
      startedAt - Date.parse(previous.playedAt) <= SESSION_GAP_MS
    ) {
      current.push(match);
    } else {
      sessions.push([match]);
    }
  }
  return sessions;
}

export function bestWinStreak(session: MatchHistoryMatch[]): number {
  let best = 0;
  let current = 0;
  for (const match of session) {
    current = match.win ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}

/** True when the player kept queueing after two losses in a row. */
export function breaksStopRule(session: MatchHistoryMatch[]): boolean {
  return session.some(
    (_, index) =>
      index >= 2 && !session[index - 1].win && !session[index - 2].win,
  );
}
