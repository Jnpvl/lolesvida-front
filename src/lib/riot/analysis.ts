import type { ChampRow, DashboardResponse } from "../api";
import { championIconUrl, DDRAGON_VERSION, PATCH_DISPLAY } from "../ddragon";
import type {
  FrequentTeammate,
  MatchHistoryMatch,
  MatchParticipant,
  MatchQueue,
  PlayerRole,
} from "../history-types";
import { PATCH_NOTES } from "../patch-notes";
import { csPerMin, duoTagFor, kdaRatio, winrateOf } from "../stats";
import type { ChampIndexEntry } from "./ddragon-index";
import { spellKeyFromId } from "./spells";
import type { RiotMatch, RiotMatchParticipant } from "./types";

const SESSION_GAP_MS = 45 * 60_000;

export function queueFromId(queueId: number): MatchQueue | null {
  if (queueId === 420) return "Solo/Duo";
  if (queueId === 440) return "Flex";
  if (queueId === 450) return "ARAM";
  return null;
}

export function roleFromPosition(
  position: string | undefined,
  fallback: PlayerRole,
): PlayerRole {
  const key = (position ?? "").toUpperCase();
  if (key === "TOP") return "Top";
  if (key === "JUNGLE") return "Jungla";
  if (key === "MIDDLE" || key === "MID") return "Mid";
  if (key === "BOTTOM" || key === "ADC") return "ADC";
  if (key === "UTILITY" || key === "SUPPORT") return "Soporte";
  return fallback;
}

export function riotIdOf(player: RiotMatchParticipant): string {
  if (player.riotIdGameName && player.riotIdTagline) {
    return `${player.riotIdGameName}#${player.riotIdTagline}`;
  }
  if (player.riotId?.includes("#")) return player.riotId;
  return "Invocador#LAN";
}

function itemsOf(player: RiotMatchParticipant): number[] {
  return [player.item0, player.item1, player.item2, player.item3, player.item4, player.item5].filter(
    (id) => id > 0,
  );
}

function champOf(
  player: RiotMatchParticipant,
  index: Map<number, ChampIndexEntry>,
): ChampIndexEntry {
  return (
    index.get(player.championId) ?? {
      id: player.championId,
      key: player.championName || "",
      name: player.championName || "Campeón",
      role: "Mid",
    }
  );
}

export function matchToHistory(
  match: RiotMatch,
  puuid: string,
  region: string,
  index: Map<number, ChampIndexEntry>,
): MatchHistoryMatch | null {
  const self = match.info.participants.find((p) => p.puuid === puuid);
  if (!self) return null;

  const durationSeconds = Math.max(1, match.info.gameDuration);
  const cs = self.totalMinionsKilled + self.neutralMinionsKilled;
  const teamKills = match.info.participants
    .filter((p) => p.teamId === self.teamId)
    .reduce((n, p) => n + p.kills, 0);
  const champ = champOf(self, index);
  const queue = queueFromId(match.info.queueId);
  if (!queue) return null;
  const queueId = (queue === "Flex" ? 440 : queue === "ARAM" ? 450 : 420) as
    | 420
    | 440
    | 450;

  const participants: MatchParticipant[] = match.info.participants.map((p) => {
    const info = champOf(p, index);
    return {
      riotId: riotIdOf(p),
      region,
      championId: p.championId,
      championName: info.name,
      championKey: info.key || p.championName,
      teamId: p.teamId,
      role: roleFromPosition(
        p.teamPosition || p.individualPosition,
        info.role,
      ),
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      cs: p.totalMinionsKilled + p.neutralMinionsKilled,
      damage: p.totalDamageDealtToChampions,
      items: itemsOf(p),
      spells: [spellKeyFromId(p.summoner1Id), spellKeyFromId(p.summoner2Id)],
      profileIconId: p.profileIcon,
      isSelf: p.puuid === puuid,
    };
  });

  return {
    matchId: match.metadata.matchId,
    queue,
    queueId,
    win: self.win,
    championId: self.championId,
    championName: champ.name,
    championKey: champ.key || self.championName,
    kills: self.kills,
    deaths: self.deaths,
    assists: self.assists,
    cs,
    csPerMin: csPerMin(cs, durationSeconds),
    killParticipation:
      teamKills > 0
        ? Math.round(((self.kills + self.assists) / teamKills) * 1000) / 10
        : 0,
    damage: self.totalDamageDealtToChampions,
    durationSeconds,
    playedAt: new Date(
      match.info.gameEndTimestamp ?? match.info.gameCreation,
    ).toISOString(),
    items: itemsOf(self),
    spells: [spellKeyFromId(self.summoner1Id), spellKeyFromId(self.summoner2Id)],
    participants,
  };
}

function classifyPool(row: {
  games: number;
  winrate: number;
}): ChampRow["classification"] {
  if (row.games >= 8 && row.winrate >= 52) return "main";
  if (row.games >= 5 && row.winrate < 45) return "trap";
  if (row.games >= 3 && row.winrate >= 55) return "opportunity";
  return "situational";
}

export function buildPool(
  matches: MatchHistoryMatch[],
  mastery: Array<{ championId: number; championLevel: number; championPoints: number }>,
): DashboardResponse["pool"] {
  const masteryById = new Map(mastery.map((row) => [row.championId, row]));
  const buckets = new Map<
    string,
    {
      championId: number;
      championName: string;
      championKey: string;
      games: number;
      wins: number;
      kills: number;
      deaths: number;
      assists: number;
      cs: number;
      queues: Record<string, number>;
    }
  >();

  for (const match of matches) {
    const key = match.championKey || String(match.championId);
    const row = buckets.get(key) ?? {
      championId: match.championId,
      championName: match.championName,
      championKey: match.championKey,
      games: 0,
      wins: 0,
      kills: 0,
      deaths: 0,
      assists: 0,
      cs: 0,
      queues: {},
    };
    row.games += 1;
    if (match.win) row.wins += 1;
    row.kills += match.kills;
    row.deaths += match.deaths;
    row.assists += match.assists;
    row.cs += match.csPerMin;
    row.queues[match.queue] = (row.queues[match.queue] ?? 0) + 1;
    buckets.set(key, row);
  }

  const all: ChampRow[] = [...buckets.values()]
    .map((row) => {
      const winrate = winrateOf(row.wins, row.games - row.wins);
      const masteryRow = masteryById.get(row.championId);
      const primaryQueue =
        Object.entries(row.queues).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        "Solo/Duo";
      const classification = classifyPool({ games: row.games, winrate });
      return {
        championId: row.championId,
        championName: row.championName,
        championKey: row.championKey,
        iconUrl: row.championKey ? championIconUrl(row.championKey) : "",
        games: row.games,
        wins: row.wins,
        winrate,
        kda: kdaRatio(row.kills, row.deaths, row.assists),
        csPerMin: Math.round((row.cs / row.games) * 10) / 10,
        queues: row.queues,
        primaryQueue,
        mapFocus: primaryQueue === "ARAM" ? "ARAM" : "Summoner's Rift",
        masteryPoints: masteryRow?.championPoints ?? 0,
        masteryLevel: masteryRow?.championLevel ?? 0,
        classification,
      };
    })
    .sort((a, b) => b.games - a.games || b.winrate - a.winrate);

  const srGames = matches.filter((m) => m.queue !== "ARAM").length;
  const aramGames = matches.filter((m) => m.queue === "ARAM").length;

  return {
    summary: {
      analyzedGames: matches.length,
      uniqueChampions: all.length,
      srGames,
      aramGames,
    },
    mains: all.filter((r) => r.classification === "main"),
    traps: all.filter((r) => r.classification === "trap"),
    situational: all.filter(
      (r) => r.classification === "opportunity" || r.classification === "situational",
    ),
    all,
  };
}

function sessionsOf(matches: MatchHistoryMatch[]): MatchHistoryMatch[][] {
  const chronological = [...matches].sort(
    (a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime(),
  );
  const sessions: MatchHistoryMatch[][] = [];
  for (const match of chronological) {
    const current = sessions[sessions.length - 1];
    const prev = current?.[current.length - 1];
    if (
      !current ||
      !prev ||
      new Date(match.playedAt).getTime() - new Date(prev.playedAt).getTime() >
        SESSION_GAP_MS
    ) {
      sessions.push([match]);
    } else {
      current.push(match);
    }
  }
  return sessions;
}

export function buildTilt(matches: MatchHistoryMatch[]): DashboardResponse["tilt"] {
  const sessions = sessionsOf(matches);
  const buckets = { "1": { games: 0, wins: 0 }, "2": { games: 0, wins: 0 }, "3": { games: 0, wins: 0 }, "4+": { games: 0, wins: 0 } };
  for (const session of sessions) {
    session.forEach((match, index) => {
      const key = index === 0 ? "1" : index === 1 ? "2" : index === 2 ? "3" : "4+";
      buckets[key].games += 1;
      if (match.win) buckets[key].wins += 1;
    });
  }

  const hours = new Map<number, { games: number; wins: number }>();
  for (const match of matches) {
    const hour = new Date(match.playedAt).getHours();
    const row = hours.get(hour) ?? { games: 0, wins: 0 };
    row.games += 1;
    if (match.win) row.wins += 1;
    hours.set(hour, row);
  }

  const recent = matches.slice(0, 5);
  const recentWins = recent.filter((m) => m.win).length;
  const recentWinrate = recent.length
    ? winrateOf(recentWins, recent.length - recentWins)
    : 0;
  const recentKda =
    recent.length > 0
      ? Math.round(
          (recent.reduce((n, m) => n + kdaRatio(m.kills, m.deaths, m.assists), 0) /
            recent.length) *
            100,
        ) / 100
      : 0;
  const lossStreak = (() => {
    let n = 0;
    for (const match of matches) {
      if (match.win) break;
      n += 1;
    }
    return n;
  })();
  const score = Math.max(
    0,
    Math.min(100, Math.round(100 - recentWinrate + lossStreak * 8)),
  );
  const indicator: DashboardResponse["tilt"]["tilt"]["indicator"] =
    score >= 62 || lossStreak >= 3 ? "tilted" : score >= 42 ? "warming" : "calm";

  const game3 = buckets["3"];
  const game3Wr = game3.games ? winrateOf(game3.wins, game3.games - game3.wins) : 0;
  const stopRule =
    game3.games >= 2 && game3Wr < 45
      ? `Tu porcentaje de victorias cae a ${game3Wr}% en la 3ª partida seguida. Para después de 2 derrotas en menos de 45 min.`
      : "Para después de 2 derrotas seguidas o si la sesión supera 45 min en tilt.";

  const currentSessionLength = sessions[sessions.length - 1]?.length ?? 0;

  return {
    sessionCount: sessions.length,
    currentSessionLength,
    winrateByGameInSession: (["1", "2", "3", "4+"] as const).map((gameInSession) => ({
      gameInSession,
      games: buckets[gameInSession].games,
      wins: buckets[gameInSession].wins,
      winrate: buckets[gameInSession].games
        ? winrateOf(
            buckets[gameInSession].wins,
            buckets[gameInSession].games - buckets[gameInSession].wins,
          )
        : 0,
    })),
    performanceByHour: [...hours.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([hour, row]) => ({
        hour,
        label: `${String(hour).padStart(2, "0")}–${String((hour + 2) % 24).padStart(2, "0")}`,
        games: row.games,
        winrate: winrateOf(row.wins, row.games - row.wins),
      })),
    tilt: { score, indicator, recentWinrate, recentKda },
    stopRule,
  };
}

export function buildTeammates(
  matches: MatchHistoryMatch[],
  region: string,
): FrequentTeammate[] {
  const map = new Map<
    string,
    {
      riotId: string;
      profileIconId: number;
      games: number;
      wins: number;
      roles: Record<string, number>;
      last: string;
    }
  >();

  for (const match of matches) {
    const self = match.participants.find((p) => p.isSelf);
    if (!self) continue;
    for (const mate of match.participants) {
      if (mate.isSelf || mate.teamId !== self.teamId) continue;
      const key = mate.riotId.toLowerCase();
      const row = map.get(key) ?? {
        riotId: mate.riotId,
        profileIconId: mate.profileIconId,
        games: 0,
        wins: 0,
        roles: {},
        last: match.playedAt,
      };
      row.games += 1;
      if (match.win) row.wins += 1;
      row.roles[mate.role] = (row.roles[mate.role] ?? 0) + 1;
      if (match.playedAt > row.last) row.last = match.playedAt;
      map.set(key, row);
    }
  }

  return [...map.values()]
    .filter((row) => row.games >= 2)
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, 8)
    .map((row) => {
      const losses = row.games - row.wins;
      const winrate = winrateOf(row.wins, losses);
      const usualRole = (Object.entries(row.roles).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        "Mid") as PlayerRole;
      return {
        riotId: row.riotId,
        region,
        profileIconId: row.profileIconId,
        gamesTogether: row.games,
        wins: row.wins,
        losses,
        winrate,
        usualRole,
        tag: duoTagFor(winrate),
        lastPlayedTogetherAt: row.last,
      };
    });
}

export function buildAppChallenges(
  matches: MatchHistoryMatch[],
  pool: DashboardResponse["pool"],
  tilt: DashboardResponse["tilt"],
): DashboardResponse["challenges"]["app"] {
  let streak = 0;
  let best = 0;
  for (const match of [...matches].reverse()) {
    if (match.win) {
      streak += 1;
      best = Math.max(best, streak);
    } else streak = 0;
  }
  const top3 = pool.all.slice(0, 3).reduce((n, row) => n + row.games, 0);
  const focus =
    pool.summary.analyzedGames > 0
      ? Math.round((top3 / pool.summary.analyzedGames) * 100)
      : 0;
  const stopSessions = tilt.sessionCount
    ? Math.min(5, tilt.sessionCount - (tilt.tilt.indicator === "tilted" ? 1 : 0))
    : 0;

  const rows = [
    {
      slug: "win-streak-3",
      name: "Racha limpia",
      description: "Gana 3 partidas seguidas sin tilt (sesión <45 min).",
      progress: Math.min(3, best),
      target: 3,
      unit: "victorias",
    },
    {
      slug: "main-focus",
      name: "Pool enfocado",
      description: "Juega ≥70% de tus partidas en tus 3 mains reales.",
      progress: focus,
      target: 70,
      unit: "%",
    },
    {
      slug: "stop-rule",
      name: "Regla de paro",
      description: "Respeta la regla de paro 5 sesiones seguidas.",
      progress: Math.max(0, stopSessions),
      target: 5,
      unit: "sesiones",
    },
  ];

  return rows.map((row) => {
    const percent = Math.min(100, Math.round((row.progress / row.target) * 100));
    return {
      ...row,
      completed: row.progress >= row.target,
      percent,
    };
  });
}

export function buildPatchImpact(
  pool: DashboardResponse["pool"],
): DashboardResponse["patchImpact"] {
  const keys = new Set(pool.all.map((row) => row.championKey));
  const relevant = PATCH_NOTES.changes.filter(
    (change) => change.championKey && keys.has(change.championKey),
  );
  const relevantChanges = relevant.map((change) => ({
    championId: change.championKey ?? change.id,
    championName: change.name,
    changeType:
      change.kind === "Buff" ? "buff" : change.kind === "Nerf" ? "nerf" : "adjust",
    summary: change.changes[0] ?? change.metaImpact,
    detail: change.metaImpact,
  }));
  const buffs = relevant.filter((c) => c.kind === "Buff").length;
  const nerfs = relevant.filter((c) => c.kind === "Nerf").length;
  const verdict: DashboardResponse["patchImpact"]["verdict"] =
    buffs > 0 && nerfs > 0
      ? "mixed"
      : buffs > 0
        ? "helps"
        : nerfs > 0
          ? "hurts"
          : "neutral";
  const names = relevant.slice(0, 3).map((c) => c.name);
  const verdictText =
    relevant.length === 0
      ? "Ningún campeón de tu pool reciente aparece en el catálogo 16.24."
      : `${names.join(", ")} aparecen en el parche 16.24. Impacto ${
          verdict === "helps"
            ? "favorable"
            : verdict === "hurts"
              ? "negativo"
              : verdict === "mixed"
                ? "mixto"
                : "neutral"
        } en tu pool.`;

  return {
    patchVersion: PATCH_DISPLAY,
    dataDragonVersion: DDRAGON_VERSION,
    verdict,
    verdictText,
    netScore: Math.round((buffs - nerfs) * 10) / 10,
    relevantChanges,
    catalogSample: PATCH_NOTES.changes.slice(0, 3).map((change) => ({
      championId: change.championKey ?? change.id,
      championName: change.name,
      changeType:
        change.kind === "Buff" ? "buff" : change.kind === "Nerf" ? "nerf" : "adjust",
      summary: change.changes[0] ?? change.metaImpact,
    })),
  };
}
