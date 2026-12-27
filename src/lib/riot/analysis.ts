import type { ChampRow, DashboardResponse } from "../api";
import { championIconUrl } from "../ddragon";
import type {
  FrequentTeammate,
  MatchHistoryMatch,
  MatchParticipant,
  PlayerRole,
} from "../history-types";
import { PATCH_NOTES_URL, type PatchNotes } from "../patch-types";
import { bestWinStreak, breaksStopRule, sessionsOf } from "../sessions";
import { csPerMin, duoTagFor, kdaRatio, winrateOf } from "../stats";
import type { ChampIndexEntry } from "./ddragon-index";
import { isRemake } from "./matches";
import { spellKeyFromId, TRINKET_IDS } from "./spells";
import type { RiotMastery, RiotMatch, RiotMatchParticipant } from "./types";

const QUEUES = { 420: "Solo/Duo", 440: "Flex", 450: "ARAM" } as const;

export function roleFromPosition(
  position: string | undefined,
): PlayerRole | null {
  switch ((position ?? "").toUpperCase()) {
    case "TOP":
      return "Top";
    case "JUNGLE":
      return "Jungla";
    case "MIDDLE":
      return "Mid";
    case "BOTTOM":
      return "ADC";
    case "UTILITY":
      return "Soporte";
    default:
      return null;
  }
}

function riotIdOf(player: RiotMatchParticipant): string | null {
  return player.riotIdGameName && player.riotIdTagline
    ? `${player.riotIdGameName}#${player.riotIdTagline}`
    : null;
}

export function itemsOf(player: RiotMatchParticipant): number[] {
  return [
    player.item0,
    player.item1,
    player.item2,
    player.item3,
    player.item4,
    player.item5,
  ].filter((id) => id > 0 && !TRINKET_IDS.has(id));
}

function champOf(
  player: RiotMatchParticipant,
  index: Map<number, ChampIndexEntry>,
): { key: string; name: string } {
  return (
    index.get(player.championId) ?? {
      key: player.championName,
      name: player.championName || "Campeón",
    }
  );
}

export function matchToHistory(
  match: RiotMatch,
  puuid: string,
  region: string,
  index: Map<number, ChampIndexEntry>,
): MatchHistoryMatch | null {
  const { info } = match;
  const self = info.participants.find((p) => p.puuid === puuid);
  const queueId = info.queueId as keyof typeof QUEUES;
  const queue = QUEUES[queueId];
  if (!self || !queue) return null;

  // Matches older than patch 11.20 have no end timestamp and report milliseconds.
  const durationSeconds = Math.max(
    1,
    Math.round(
      info.gameEndTimestamp ? info.gameDuration : info.gameDuration / 1000,
    ),
  );
  const endedAt =
    info.gameEndTimestamp ?? info.gameCreation + durationSeconds * 1000;
  const cs = self.totalMinionsKilled + self.neutralMinionsKilled;
  const teamKills = info.participants
    .filter((p) => p.teamId === self.teamId)
    .reduce((n, p) => n + p.kills, 0);
  const champ = champOf(self, index);

  const participants: MatchParticipant[] = info.participants.map((p) => {
    const champion = champOf(p, index);
    return {
      riotId: riotIdOf(p),
      region,
      championId: p.championId,
      championName: champion.name,
      championKey: champion.key,
      teamId: p.teamId,
      role: queue === "ARAM" ? null : roleFromPosition(p.teamPosition),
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
    remake: isRemake(match),
    win: self.win,
    championId: self.championId,
    championName: champ.name,
    championKey: champ.key,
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
    playedAt: new Date(endedAt).toISOString(),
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
  mastery: RiotMastery[] | null,
): DashboardResponse["pool"] {
  const masteryById = new Map(mastery?.map((row) => [row.championId, row]));
  // Riot leaves out champions without mastery, so a loaded list means zero.
  const noMastery = mastery ? 0 : null;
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
        masteryPoints: masteryRow?.championPoints ?? noMastery,
        masteryLevel: masteryRow?.championLevel ?? noMastery,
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

const GAME_IN_SESSION = ["1", "2", "3", "4+"] as const;

/** `matches` must be newest first and without remakes. */
export function buildTilt(
  matches: MatchHistoryMatch[],
): DashboardResponse["tilt"] {
  const sessions = sessionsOf(matches);
  const winrateByGameInSession = GAME_IN_SESSION.map((gameInSession, index) => {
    const rows = sessions.flatMap((session) =>
      gameInSession === "4+" ? session.slice(3) : session.slice(index, index + 1),
    );
    const wins = rows.filter((match) => match.win).length;
    return {
      gameInSession,
      games: rows.length,
      wins,
      winrate: winrateOf(wins, rows.length - wins),
    };
  });

  const recent = matches.slice(0, 5);
  const recentWins = recent.filter((match) => match.win).length;
  const recentWinrate = winrateOf(recentWins, recent.length - recentWins);
  const sum = (key: "kills" | "deaths" | "assists") =>
    recent.reduce((total, match) => total + match[key], 0);
  const recentKda = recent.length
    ? kdaRatio(sum("kills"), sum("deaths"), sum("assists"))
    : 0;
  const firstWin = matches.findIndex((match) => match.win);
  const lossStreak = firstWin < 0 ? matches.length : firstWin;
  const score = recent.length
    ? Math.min(100, Math.round(100 - recentWinrate + lossStreak * 8))
    : 0;

  const third = winrateByGameInSession[2];
  const rule = "Para después de 2 derrotas seguidas en la misma sesión.";
  return {
    sessionCount: sessions.length,
    lastSessionLength: sessions.at(-1)?.length ?? 0,
    winrateByGameInSession,
    tilt: {
      score,
      indicator:
        score >= 62 || lossStreak >= 3
          ? "tilted"
          : score >= 42
            ? "warming"
            : "calm",
      recentGames: recent.length,
      recentWinrate,
      recentKda,
    },
    stopRule:
      third.games >= 5 && third.winrate < 45
        ? `Ganas ${third.winrate}% de tus terceras partidas de sesión. ${rule}`
        : rule,
  };
}

export function buildTeammates(
  matches: MatchHistoryMatch[],
  region: string,
): FrequentTeammate[] {
  type Row = {
    riotId: string;
    profileIconId: number;
    games: number;
    wins: number;
    roles: Map<PlayerRole, number>;
    last: string;
  };
  const rows = new Map<string, Row>();

  for (const match of matches) {
    const self = match.participants.find((p) => p.isSelf);
    if (!self) continue;
    for (const mate of match.participants) {
      if (mate.isSelf || !mate.riotId || mate.teamId !== self.teamId) continue;
      const key = mate.riotId.toLowerCase();
      const row = rows.get(key) ?? {
        riotId: mate.riotId,
        profileIconId: mate.profileIconId,
        games: 0,
        wins: 0,
        roles: new Map<PlayerRole, number>(),
        last: match.playedAt,
      };
      row.games += 1;
      if (match.win) row.wins += 1;
      if (mate.role) row.roles.set(mate.role, (row.roles.get(mate.role) ?? 0) + 1);
      if (match.playedAt > row.last) row.last = match.playedAt;
      rows.set(key, row);
    }
  }

  return [...rows.values()]
    .filter((row) => row.games >= 2)
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, 8)
    .map((row) => {
      const losses = row.games - row.wins;
      const winrate = winrateOf(row.wins, losses);
      return {
        riotId: row.riotId,
        region,
        profileIconId: row.profileIconId,
        gamesTogether: row.games,
        wins: row.wins,
        losses,
        winrate,
        usualRole:
          [...row.roles.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
        tag: duoTagFor(winrate),
        lastPlayedTogetherAt: row.last,
      };
    });
}

const STOP_RULE_SESSIONS = 5;

export function buildAppChallenges(
  matches: MatchHistoryMatch[],
  pool: DashboardResponse["pool"],
): DashboardResponse["challenges"]["app"] {
  const sessions = sessionsOf(matches);
  const bestStreak = Math.max(0, ...sessions.map(bestWinStreak));

  const { analyzedGames } = pool.summary;
  const topGames = pool.all.slice(0, 3).reduce((n, row) => n + row.games, 0);
  const focus = analyzedGames ? Math.round((topGames / analyzedGames) * 100) : 0;

  const newestFirst = [...sessions].reverse();
  const firstBreak = newestFirst.findIndex(breaksStopRule);
  const respected = firstBreak < 0 ? sessions.length : firstBreak;
  const broken = sessions.filter(breaksStopRule).length;

  const rows = [
    {
      slug: "win-streak-3",
      name: "Racha limpia",
      description: "Gana 3 partidas seguidas en una misma sesión.",
      detail: `Tu mejor racha en una sesión: ${bestStreak}`,
      progress: Math.min(3, bestStreak),
      target: 3,
      unit: "victorias",
    },
    {
      slug: "main-focus",
      name: "Pool enfocado",
      description:
        "Juega al menos 70% de tus partidas con tus 3 campeones más jugados.",
      detail: `${topGames} de ${analyzedGames} partidas analizadas`,
      progress: focus,
      target: 70,
      unit: "%",
    },
    {
      slug: "stop-rule",
      name: "Regla de paro",
      description: `Para tras 2 derrotas seguidas durante ${STOP_RULE_SESSIONS} sesiones consecutivas.`,
      detail: `${sessions.length} sesiones revisadas · ${broken} sin respetar la regla`,
      progress: Math.min(STOP_RULE_SESSIONS, respected),
      target: STOP_RULE_SESSIONS,
      unit: "sesiones",
    },
  ];

  return rows.map((row) => ({
    ...row,
    completed: row.progress >= row.target,
    percent: Math.min(100, Math.round((row.progress / row.target) * 100)),
  }));
}

/** Crosses the player's mains with the official notes. Nothing else counts. */
export function buildPatchImpact(
  pool: DashboardResponse["pool"],
  notes: PatchNotes | null,
): DashboardResponse["patchImpact"] {
  if (!notes) {
    return {
      status: "unavailable",
      patchVersion: null,
      sourceUrl: PATCH_NOTES_URL,
      verdict: "neutral",
      verdictText: "No se pudieron leer las notas oficiales de Riot.",
      relevantChanges: [],
    };
  }

  const mains = new Set(pool.mains.map((row) => row.championKey));
  const relevant = notes.changes.filter(
    (change) => change.championKey && mains.has(change.championKey),
  );
  const buffs = relevant.filter((change) => change.kind === "Buff").length;
  const nerfs = relevant.filter((change) => change.kind === "Nerf").length;
  const verdict =
    buffs > 0 && nerfs > 0
      ? "mixed"
      : buffs > 0
        ? "helps"
        : nerfs > 0
          ? "hurts"
          : "neutral";
  const names = relevant.map((change) => change.name).join(", ");
  const verdictText =
    mains.size === 0
      ? "Todavía no hay mains claros en tus partidas recientes para cruzarlos con el parche."
      : relevant.length === 0
        ? `Ninguno de tus mains cambió en el parche ${notes.version}.`
        : `Cambios del parche ${notes.version} en tus mains: ${names}.`;

  return {
    status: "ok",
    patchVersion: notes.version,
    sourceUrl: notes.url,
    verdict,
    verdictText,
    relevantChanges: relevant.map((change) => ({
      championKey: change.championKey ?? "",
      championName: change.name,
      kind: change.kind,
      lines: change.groups.flatMap((group) =>
        group.lines.map((line) =>
          group.title ? `${group.title} — ${line}` : line,
        ),
      ),
    })),
  };
}
