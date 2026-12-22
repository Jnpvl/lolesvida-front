import { CHAMP_BY_KEY, CHAMPS, ROLES, SPELLS } from "./game-catalog";
import type { CatalogChamp } from "./game-catalog";
import type { PlayerRole } from "./history-types";
import { challengeTierEs } from "./labels";
import type {
  LiveAlert,
  LiveGame,
  LivePlayer,
  LivePlayerStats,
  LivePlayerTag,
  LiveRank,
  SpectatorCurrentGame,
  SpectatorParticipant,
} from "./live-game-types";
import { winrateOf } from "./stats";

const DIVISIONS = ["IV", "III", "II", "I"] as const;
const TIERS = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "EMERALD",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
] as const;

const SPELL_KEY_BY_ID: Record<number, string> = {
  1: "SummonerBoost",
  3: "SummonerExhaust",
  4: "SummonerFlash",
  6: "SummonerHaste",
  7: "SummonerHeal",
  11: "SummonerSmite",
  12: "SummonerTeleport",
  13: "SummonerMana",
  14: "SummonerDot",
  21: "SummonerBarrier",
  32: "SummonerSnowball",
};

const SPELL_ID_BY_KEY: Record<string, number> = Object.fromEntries(
  Object.entries(SPELL_KEY_BY_ID).map(([id, key]) => [key, Number(id)]),
);

const CHAMP_BY_ID = new Map(CHAMPS.map((champ) => [champ.id, champ]));

const NAMES = [
  "Nube", "Rio", "Kira", "Sol", "Bruma", "Eco", "Luna", "Pax", "Nova", "Iris",
  "Dante", "Mika", "Sora", "Vega", "Axel", "Nico", "Ren", "Yuki", "Otto", "Lea",
  "Ciro", "Noa", "Teo", "Ivo", "Vera", "Gael", "Luz", "Enzo", "Aria", "Kenji",
];

const TAGS = ["GG", "000", "OP", "WIN", "LOL", "PRO", "777", "MID", "JG", "SUP", "ADC", "TOP"];

type Rng = () => number;

type SeedPlayer = {
  riotId: string;
  championKey: string;
  role: PlayerRole;
  tier: string;
  division?: string;
  games: number;
  wins: number;
  teamId: 100 | 200;
  isSelf?: boolean;
};

/** Hand-authored lobby for the LAN demo so the quick read stays stable. */
const LOLESVIDA_SEEDS: SeedPlayer[] = [
  { teamId: 100, role: "Top", riotId: "Gael#TOP", championKey: "Garen", tier: "GOLD", division: "I", games: 31, wins: 18 },
  { teamId: 100, role: "Jungla", riotId: "Kenji#JG", championKey: "Vi", tier: "GOLD", division: "III", games: 14, wins: 9 },
  { teamId: 100, role: "Mid", riotId: "lolesvida#0000", championKey: "Fizz", tier: "GOLD", division: "II", games: 28, wins: 17, isSelf: true },
  { teamId: 100, role: "ADC", riotId: "Hana#ADC", championKey: "Jinx", tier: "GOLD", division: "II", games: 19, wins: 10 },
  { teamId: 100, role: "Soporte", riotId: "Noa#SUP", championKey: "Nautilus", tier: "GOLD", division: "IV", games: 22, wins: 11 },
  { teamId: 200, role: "Top", riotId: "Axel#TOP", championKey: "Camille", tier: "PLATINUM", division: "IV", games: 16, wins: 6 },
  { teamId: 200, role: "Jungla", riotId: "Ren#JG", championKey: "LeeSin", tier: "PLATINUM", division: "II", games: 22, wins: 15 },
  { teamId: 200, role: "Mid", riotId: "Yuki#MID", championKey: "Syndra", tier: "GOLD", division: "I", games: 1, wins: 0 },
  { teamId: 200, role: "ADC", riotId: "Mika#ADC", championKey: "Kaisa", tier: "PLATINUM", division: "III", games: 36, wins: 21 },
  { teamId: 200, role: "Soporte", riotId: "Sora#SUP", championKey: "Nami", tier: "PLATINUM", division: "III", games: 27, wins: 16 },
];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function mulberry32(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isLolesvida(riotId: string, region: string): boolean {
  return (
    riotId.trim().toLowerCase() === "lolesvida#0000" &&
    region.trim().toLowerCase() === "la1"
  );
}

export function rankValue(tier?: string, division?: string): number {
  const index = TIERS.indexOf((tier ?? "").toUpperCase() as (typeof TIERS)[number]);
  if (index < 0) return 0;
  if (index >= 7) return index * 4 + 3;
  const divisionIndex = Math.max(
    0,
    DIVISIONS.indexOf((division ?? "IV").toUpperCase() as (typeof DIVISIONS)[number]),
  );
  return index * 4 + divisionIndex;
}

export function rankFromValue(value: number): LiveRank {
  const clamped = Math.max(0, Math.min(TIERS.length * 4 - 1, Math.round(value)));
  const tierIndex = Math.min(TIERS.length - 1, Math.floor(clamped / 4));
  const tier = TIERS[tierIndex];
  if (tierIndex >= 7) {
    return { tier, label: challengeTierEs(tier) };
  }
  const division = DIVISIONS[clamped % 4];
  return {
    tier,
    division,
    label: `${challengeTierEs(tier)} ${division}`,
  };
}

export function formatRank(tier?: string, division?: string): LiveRank {
  if (!tier) return { tier: "", label: "Sin clasificar" };
  return rankFromValue(rankValue(tier, division));
}

function queueLabel(queueId: number): string {
  if (queueId === 420) return "Solo/Duo";
  if (queueId === 440) return "Flex";
  if (queueId === 450) return "ARAM";
  if (queueId === 400 || queueId === 430) return "Normal";
  return "Personalizada";
}

function spellKey(spellId: number): string {
  return SPELL_KEY_BY_ID[spellId] ?? "SummonerFlash";
}

function spellId(spellKeyName: string): number {
  return SPELL_ID_BY_KEY[spellKeyName] ?? 4;
}

export function tagFor(games: number, winrate: number): LivePlayerTag {
  if (games <= 2) return "first_time";
  if (winrate < 45 && games >= 6) return "tilt";
  if (winrate >= 63 && games >= 10) return "streak";
  if (games >= 18) return "main";
  return winrate >= 55 ? "streak" : "main";
}

function averageRank(players: LivePlayer[]): LiveRank {
  if (players.length === 0) return { tier: "", label: "Sin clasificar" };
  const total = players.reduce(
    (sum, player) => sum + rankValue(player.rank.tier, player.rank.division),
    0,
  );
  return rankFromValue(total / players.length);
}

function buildAlerts(blue: LivePlayer[], red: LivePlayer[]): LiveAlert[] {
  const self = [...blue, ...red].find((player) => player.isSelf);
  const enemies = self?.teamId === 200 ? blue : red;
  const alerts: LiveAlert[] = [];
  const threat = [...enemies].sort(
    (a, b) => b.championWinrate - a.championWinrate || b.championGames - a.championGames,
  )[0];
  if (threat && threat.championGames > 0) {
    alerts.push({
      id: "threat",
      text: `Rival más peligroso: ${threat.role} enemigo (${Math.round(threat.championWinrate)}% WR en ${threat.championGames} partidas)`,
    });
  }
  const adc = enemies.find((player) => player.role === "ADC");
  const support = enemies.find((player) => player.role === "Soporte");
  if (adc && support && adc.championGames >= 10 && support.championGames >= 10) {
    alerts.push({ id: "duo", text: "Dúo enemigo detectado en Bot" });
  }
  const first = enemies.find((player) => player.tag === "first_time");
  const tilted = enemies.find((player) => player.tag === "tilt");
  if (first) {
    alerts.push({
      id: "first",
      text: `${first.role} enemigo: Primera vez con ${first.championName}`,
    });
  } else if (tilted) {
    alerts.push({
      id: "tilt",
      text: `${tilted.role} enemigo en tilt (${Math.round(tilted.championWinrate)}% WR en ${tilted.championGames} partidas)`,
    });
  }
  return alerts.slice(0, 3);
}

function byRole(a: LivePlayer, b: LivePlayer): number {
  return ROLES.indexOf(a.role) - ROLES.indexOf(b.role);
}

/**
 * Turn a spectator-v5 payload plus joined stats into the En vivo view.
 * Missing stats fall back to "Sin clasificar" and Primera vez.
 */
export function liveGameFromSpectator(
  game: SpectatorCurrentGame,
  stats: LivePlayerStats[],
  now = Date.now(),
): LiveGame {
  const statsById = new Map(
    stats.map((row) => [row.riotId.trim().toLowerCase(), row]),
  );
  const teamCounts = new Map<number, number>();
  const players = game.participants
    .filter((participant) => !participant.bot)
    .map((participant) => toPlayer(participant, statsById, teamCounts));
  const blue = players.filter((player) => player.teamId === 100).sort(byRole);
  const red = players.filter((player) => player.teamId === 200).sort(byRole);
  const durationSeconds = Math.max(
    0,
    Math.floor((now - game.gameStartTime) / 1000),
  );
  return {
    gameId: game.gameId,
    queueId: game.gameQueueConfigId,
    queueLabel: queueLabel(game.gameQueueConfigId),
    durationSeconds,
    blueRank: averageRank(blue),
    redRank: averageRank(red),
    alerts: buildAlerts(blue, red),
    blue,
    red,
  };
}

function toPlayer(
  participant: SpectatorParticipant,
  statsById: Map<string, LivePlayerStats>,
  teamCounts: Map<number, number>,
): LivePlayer {
  const slot = teamCounts.get(participant.teamId) ?? 0;
  teamCounts.set(participant.teamId, slot + 1);
  const joined = statsById.get(participant.riotId.trim().toLowerCase());
  const champ = CHAMP_BY_ID.get(participant.championId);
  const games = joined?.championGames ?? 0;
  const wins = joined?.championWins ?? 0;
  const winrate = winrateOf(wins, Math.max(0, games - wins));
  const role = joined?.role ?? ROLES[slot] ?? "Mid";
  return {
    riotId: participant.riotId,
    region: joined?.region ?? "la1",
    championId: participant.championId,
    championName: participant.championName ?? champ?.name ?? "Campeón",
    championKey: participant.championKey ?? champ?.key ?? "",
    spells: [spellKey(participant.spell1Id), spellKey(participant.spell2Id)],
    role,
    teamId: participant.teamId,
    rank: formatRank(joined?.tier, joined?.division),
    championGames: games,
    championWins: wins,
    championWinrate: winrate,
    tag: joined?.tag ?? tagFor(games, winrate),
    isSelf: Boolean(joined?.isSelf),
  };
}

function seedsToGame(
  seeds: SeedPlayer[],
  region: string,
  queueId: number,
  durationSeconds: number,
  gameId: number,
  now: number,
): LiveGame {
  const participants: SpectatorParticipant[] = [];
  const stats: LivePlayerStats[] = [];
  for (const seed of seeds) {
    const champ = CHAMP_BY_KEY[seed.championKey];
    const spells = SPELLS[seed.role];
    participants.push({
      riotId: seed.riotId,
      championId: champ?.id ?? 0,
      spell1Id: spellId(spells[0]),
      spell2Id: spellId(spells[1]),
      teamId: seed.teamId,
    });
    stats.push({
      riotId: seed.riotId,
      region,
      role: seed.role,
      tier: seed.tier,
      division: seed.division,
      championGames: seed.games,
      championWins: seed.wins,
      isSelf: seed.isSelf,
    });
  }
  return liveGameFromSpectator(
    {
      gameId,
      gameStartTime: now - durationSeconds * 1000,
      gameQueueConfigId: queueId,
      participants,
    },
    stats,
    now,
  );
}

function nextName(rng: Rng, used: Set<string>): string {
  for (let attempt = 0; attempt < 40; attempt++) {
    const name = NAMES[Math.floor(rng() * NAMES.length)];
    const tag = TAGS[Math.floor(rng() * TAGS.length)];
    const riotId = `${name}#${tag}`;
    if (!used.has(riotId.toLowerCase())) {
      used.add(riotId.toLowerCase());
      return riotId;
    }
  }
  const fallback = `Jugador#${Math.floor(rng() * 9000 + 1000)}`;
  used.add(fallback.toLowerCase());
  return fallback;
}

function champsFor(role: PlayerRole): CatalogChamp[] {
  return CHAMPS.filter((champ) => champ.role === role);
}

function pickChamp(rng: Rng, role: PlayerRole, used: Set<string>): CatalogChamp {
  const open = champsFor(role).filter((champ) => !used.has(champ.key));
  const pool = open.length > 0 ? open : champsFor(role);
  const champ = pool[Math.floor(rng() * pool.length)] ?? CHAMPS[0];
  used.add(champ.key);
  return champ;
}

function genericSeeds(riotId: string, rng: Rng): SeedPlayer[] {
  const usedNames = new Set<string>([riotId.trim().toLowerCase()]);
  const usedChamps = new Set<string>();
  const selfRole = ROLES[Math.floor(rng() * ROLES.length)];
  const base = rankValue(
    ["SILVER", "GOLD", "PLATINUM", "EMERALD"][Math.floor(rng() * 4)],
    DIVISIONS[Math.floor(rng() * DIVISIONS.length)],
  );
  return ROLES.flatMap((role) =>
    ([100, 200] as const).map((teamId) => {
      const isSelf = teamId === 100 && role === selfRole;
      const champ = pickChamp(rng, role, usedChamps);
      const games = isSelf ? 12 + Math.floor(rng() * 24) : 1 + Math.floor(rng() * 36);
      const wins = Math.min(games, Math.round(games * (0.3 + rng() * 0.45)));
      const rank = rankFromValue(base + Math.floor(rng() * 5) - 2);
      return {
        teamId,
        role,
        riotId: isSelf ? riotId.trim() : nextName(rng, usedNames),
        championKey: champ.key,
        tier: rank.tier,
        division: rank.division,
        games,
        wins,
        isSelf,
      };
    }),
  );
}

/** Realistic lobby for lolesvida#0000 on LAN, deterministic for every other Riot ID. */
export function buildLiveGame(
  riotId: string,
  region: string,
  now = Date.now(),
): LiveGame {
  const cleaned = riotId.trim();
  const platform = region.trim().toLowerCase();
  if (isLolesvida(cleaned, platform)) {
    const seeds = LOLESVIDA_SEEDS.map((seed) =>
      seed.isSelf ? { ...seed, riotId: cleaned } : seed,
    );
    return seedsToGame(seeds, platform, 420, 14 * 60 + 22, 5142024, now);
  }
  const rng = mulberry32(hash(`${cleaned}|${platform}|live`));
  const queueId = rng() < 0.72 ? 420 : 440;
  const durationSeconds = 5 * 60 + Math.floor(rng() * (24 * 60));
  const gameId = hash(`${cleaned}|${platform}|game`) % 1_000_000_000;
  return seedsToGame(
    genericSeeds(cleaned, rng),
    platform,
    queueId,
    durationSeconds,
    gameId,
    now,
  );
}
