import { CHAMP_BY_KEY, CHAMPS, ITEM_BUILDS, PROFILE_ICON_IDS, ROLES, SPELLS, ARAM_SPELLS } from "./game-catalog";
import type { CatalogChamp } from "./game-catalog";
import type {
  FrequentTeammate,
  MatchHistoryMatch,
  MatchParticipant,
  MatchQueue,
  PlayerRole,
} from "./history-types";
import { csPerMin, duoTagFor, winrateOf } from "./stats";

type Rng = () => number;

type PlayerScript = {
  queue: MatchQueue;
  win: boolean;
  championKey: string;
  kills: number;
  deaths: number;
  assists: number;
  durationSeconds: number;
  hoursAgo: number;
  cs: number;
  damage: number;
  kp: number;
  items: number[];
  spells: [string, string];
};

const QUEUE_ID: Record<MatchQueue, 420 | 440 | 450> = {
  "Solo/Duo": 420,
  Flex: 440,
  ARAM: 450,
};

const NAMES = [
  "Nube", "Rio", "Kira", "Sol", "Bruma", "Eco", "Luna", "Pax", "Nova", "Iris",
  "Dante", "Mika", "Sora", "Vega", "Axel", "Nico", "Ren", "Yuki", "Otto", "Lea",
  "Ciro", "Noa", "Teo", "Ivo", "Vera", "Gael", "Luz", "Enzo", "Aria", "Kenji",
  "Hana", "Milo", "Ona", "Raul", "Ines", "Taro", "Elio", "Nara", "Biel", "Sena",
];

const TAGS = ["GG", "000", "OP", "WIN", "LOL", "PRO", "777", "MID", "JG", "SUP", "ADC", "TOP"];

const GENERIC_QUEUES: MatchQueue[] = [
  "Solo/Duo", "Solo/Duo", "Solo/Duo", "Solo/Duo", "Solo/Duo", "Solo/Duo",
  "Solo/Duo", "Solo/Duo",
  "Flex", "Flex", "Flex", "Flex", "Flex",
  "ARAM", "ARAM", "ARAM", "ARAM", "ARAM",
];

const SR_KEYS = [
  "Ahri", "Yasuo", "Kaisa", "Jinx", "LeeSin", "Sett", "Syndra", "Ezreal",
  "Vi", "Caitlyn", "Orianna", "Thresh", "Gwen", "Diana", "Viego", "Leona",
];

const ARAM_KEYS = ["Lux", "Ziggs", "Brand", "MissFortune", "Seraphine", "Veigar", "Jinx", "Jhin"];

/** The five most recent Summoner's Rift games for lolesvida#0000, then extra queues. */
const LOLESVIDA_SCRIPTS: PlayerScript[] = [
  {
    queue: "Solo/Duo",
    win: true,
    championKey: "Fizz",
    kills: 7,
    deaths: 5,
    assists: 5,
    durationSeconds: 28 * 60 + 14,
    hoursAgo: 2,
    cs: 192,
    damage: 21480,
    kp: 62,
    items: [3020, 3100, 3157, 4645, 3089, 3135],
    spells: ["SummonerFlash", "SummonerDot"],
  },
  {
    queue: "Solo/Duo",
    win: false,
    championKey: "Malzahar",
    kills: 1,
    deaths: 5,
    assists: 10,
    durationSeconds: 33 * 60 + 40,
    hoursAgo: 5,
    cs: 198,
    damage: 18620,
    kp: 71,
    items: [3020, 6653, 3116, 3157, 3165, 3137],
    spells: ["SummonerFlash", "SummonerTeleport"],
  },
  {
    queue: "Solo/Duo",
    win: false,
    championKey: "Taliyah",
    kills: 4,
    deaths: 12,
    assists: 9,
    durationSeconds: 36 * 60 + 8,
    hoursAgo: 9,
    cs: 221,
    damage: 24350,
    kp: 52,
    items: [3020, 6655, 4645, 3157, 3089, 3135],
    spells: ["SummonerFlash", "SummonerDot"],
  },
  {
    queue: "Solo/Duo",
    win: false,
    championKey: "Zeri",
    kills: 0,
    deaths: 1,
    assists: 1,
    durationSeconds: 21 * 60 + 6,
    hoursAgo: 26,
    cs: 97,
    damage: 7420,
    kp: 17,
    items: [3006, 6672, 3046, 6676, 0, 0],
    spells: ["SummonerFlash", "SummonerHeal"],
  },
  {
    queue: "Solo/Duo",
    win: true,
    championKey: "Ashe",
    kills: 3,
    deaths: 3,
    assists: 3,
    durationSeconds: 31 * 60 + 52,
    hoursAgo: 30,
    cs: 229,
    damage: 19740,
    kp: 46,
    items: [3006, 6672, 3046, 3031, 3036, 3026],
    spells: ["SummonerFlash", "SummonerHeal"],
  },
  {
    queue: "Solo/Duo",
    win: true,
    championKey: "Jinx",
    kills: 8,
    deaths: 2,
    assists: 9,
    durationSeconds: 29 * 60 + 18,
    hoursAgo: 50,
    cs: 244,
    damage: 26810,
    kp: 68,
    items: [3006, 6672, 3046, 3031, 3036, 3072],
    spells: ["SummonerFlash", "SummonerHeal"],
  },
  {
    queue: "Solo/Duo",
    win: false,
    championKey: "Fizz",
    kills: 2,
    deaths: 7,
    assists: 4,
    durationSeconds: 27 * 60 + 5,
    hoursAgo: 54,
    cs: 171,
    damage: 14220,
    kp: 40,
    items: [3020, 3100, 3157, 4645, 0, 0],
    spells: ["SummonerFlash", "SummonerDot"],
  },
  {
    queue: "Solo/Duo",
    win: true,
    championKey: "Ashe",
    kills: 6,
    deaths: 4,
    assists: 7,
    durationSeconds: 34 * 60 + 11,
    hoursAgo: 72,
    cs: 261,
    damage: 23110,
    kp: 57,
    items: [3006, 3087, 3094, 3031, 3033, 3026],
    spells: ["SummonerFlash", "SummonerHeal"],
  },
  {
    queue: "Solo/Duo",
    win: false,
    championKey: "Galio",
    kills: 1,
    deaths: 6,
    assists: 8,
    durationSeconds: 32 * 60 + 44,
    hoursAgo: 78,
    cs: 184,
    damage: 15330,
    kp: 45,
    items: [3020, 6657, 3157, 3102, 3089, 0],
    spells: ["SummonerFlash", "SummonerTeleport"],
  },
  {
    queue: "Solo/Duo",
    win: true,
    championKey: "Poppy",
    kills: 4,
    deaths: 3,
    assists: 11,
    durationSeconds: 33 * 60 + 2,
    hoursAgo: 96,
    cs: 201,
    damage: 16890,
    kp: 60,
    items: [3047, 3078, 3053, 6333, 3065, 3026],
    spells: ["SummonerFlash", "SummonerTeleport"],
  },
  {
    queue: "Flex",
    win: true,
    championKey: "Poppy",
    kills: 5,
    deaths: 2,
    assists: 9,
    durationSeconds: 30 * 60 + 26,
    hoursAgo: 102,
    cs: 188,
    damage: 17440,
    kp: 64,
    items: [3047, 6631, 3071, 3074, 3156, 3026],
    spells: ["SummonerFlash", "SummonerTeleport"],
  },
  {
    queue: "Flex",
    win: false,
    championKey: "Fizz",
    kills: 3,
    deaths: 6,
    assists: 5,
    durationSeconds: 28 * 60 + 47,
    hoursAgo: 120,
    cs: 176,
    damage: 15990,
    kp: 42,
    items: [3020, 3100, 3157, 4645, 3089, 0],
    spells: ["SummonerFlash", "SummonerDot"],
  },
  {
    queue: "Flex",
    win: true,
    championKey: "Galio",
    kills: 2,
    deaths: 4,
    assists: 14,
    durationSeconds: 35 * 60 + 19,
    hoursAgo: 126,
    cs: 196,
    damage: 18220,
    kp: 73,
    items: [3020, 6657, 3157, 3089, 3102, 3135],
    spells: ["SummonerFlash", "SummonerTeleport"],
  },
  {
    queue: "Flex",
    win: true,
    championKey: "Ashe",
    kills: 9,
    deaths: 5,
    assists: 6,
    durationSeconds: 38 * 60 + 4,
    hoursAgo: 148,
    cs: 287,
    damage: 31240,
    kp: 58,
    items: [3006, 6672, 3046, 3031, 3036, 3026],
    spells: ["SummonerFlash", "SummonerBarrier"],
  },
  {
    queue: "ARAM",
    win: true,
    championKey: "Lux",
    kills: 14,
    deaths: 8,
    assists: 22,
    durationSeconds: 18 * 60 + 12,
    hoursAgo: 154,
    cs: 48,
    damage: 38420,
    kp: 78,
    items: [3020, 6655, 3089, 4645, 3165, 3157],
    spells: ["SummonerFlash", "SummonerSnowball"],
  },
  {
    queue: "ARAM",
    win: false,
    championKey: "MissFortune",
    kills: 5,
    deaths: 11,
    assists: 12,
    durationSeconds: 16 * 60 + 40,
    hoursAgo: 170,
    cs: 41,
    damage: 22110,
    kp: 55,
    items: [3006, 3087, 3031, 3036, 3072, 0],
    spells: ["SummonerFlash", "SummonerSnowball"],
  },
  {
    queue: "ARAM",
    win: true,
    championKey: "Jinx",
    kills: 18,
    deaths: 6,
    assists: 15,
    durationSeconds: 19 * 60 + 5,
    hoursAgo: 176,
    cs: 62,
    damage: 41280,
    kp: 80,
    items: [3006, 6672, 3046, 3031, 3072, 3026],
    spells: ["SummonerFlash", "SummonerSnowball"],
  },
  {
    queue: "ARAM",
    win: false,
    championKey: "Lux",
    kills: 7,
    deaths: 10,
    assists: 16,
    durationSeconds: 17 * 60 + 28,
    hoursAgo: 198,
    cs: 39,
    damage: 27440,
    kp: 64,
    items: [3020, 6653, 3116, 3089, 3135, 3157],
    spells: ["SummonerFlash", "SummonerSnowball"],
  },
];

const LOLESVIDA_MATES: Array<Omit<FrequentTeammate, "region" | "winrate" | "tag" | "lastPlayedTogetherAt"> & { hoursAgo: number }> = [
  { riotId: "Nube#LAN", profileIconId: 588, gamesTogether: 24, wins: 16, losses: 8, usualRole: "Soporte", hoursAgo: 2 },
  { riotId: "Rio#JG", profileIconId: 1235, gamesTogether: 19, wins: 12, losses: 7, usualRole: "Jungla", hoursAgo: 5 },
  { riotId: "Kira#MID", profileIconId: 1340, gamesTogether: 15, wins: 8, losses: 7, usualRole: "Mid", hoursAgo: 26 },
  { riotId: "Sol#ADC", profileIconId: 1450, gamesTogether: 14, wins: 7, losses: 7, usualRole: "ADC", hoursAgo: 30 },
  { riotId: "Bruma#TOP", profileIconId: 1626, gamesTogether: 13, wins: 5, losses: 8, usualRole: "Top", hoursAgo: 50 },
  { riotId: "Eco#SUP", profileIconId: 3152, gamesTogether: 11, wins: 7, losses: 4, usualRole: "Soporte", hoursAgo: 72 },
  { riotId: "Luna#JG", profileIconId: 3379, gamesTogether: 9, wins: 4, losses: 5, usualRole: "Jungla", hoursAgo: 102 },
  { riotId: "Pax#FLEX", profileIconId: 3542, gamesTogether: 8, wins: 4, losses: 4, usualRole: "ADC", hoursAgo: 154 },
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

function padItems(items: number[]): number[] {
  return [...items, 0, 0, 0, 0, 0, 0].slice(0, 6);
}

function requireChamp(key: string): CatalogChamp {
  const champ = CHAMP_BY_KEY[key];
  if (!champ) throw new Error(`Unknown champion key: ${key}`);
  return champ;
}

function nextName(rng: Rng, used: Set<string>): string {
  for (let attempt = 0; attempt < 80; attempt++) {
    const name = NAMES[Math.floor(rng() * NAMES.length)];
    const tag = TAGS[Math.floor(rng() * TAGS.length)];
    const id = `${name}#${tag}`;
    if (!used.has(id.toLowerCase())) {
      used.add(id.toLowerCase());
      return id;
    }
  }
  const fallback = `Invocador#${1000 + Math.floor(rng() * 8000)}`;
  used.add(fallback.toLowerCase());
  return fallback;
}

function pickChamp(rng: Rng, role: PlayerRole, used: Set<string>, aram: boolean): CatalogChamp {
  const pool = aram ? CHAMPS : CHAMPS.filter((champ) => champ.role === role);
  const open = pool.filter((champ) => !used.has(champ.key));
  const source = open.length > 0 ? open : pool;
  const champ = source[Math.floor(rng() * source.length)];
  used.add(champ.key);
  return champ;
}

function pickItems(role: PlayerRole, rng: Rng): number[] {
  const builds = ITEM_BUILDS[role];
  return padItems(builds[Math.floor(rng() * builds.length)]);
}

function spellsFor(role: PlayerRole, rng: Rng, aram: boolean): [string, string] {
  if (aram) return ARAM_SPELLS;
  if (rng() < 0.2 && role === "Mid") return ["SummonerFlash", "SummonerTeleport"];
  if (rng() < 0.15 && role === "ADC") return ["SummonerFlash", "SummonerBarrier"];
  return SPELLS[role];
}

function iconFor(rng: Rng): number {
  return PROFILE_ICON_IDS[Math.floor(rng() * PROFILE_ICON_IDS.length)];
}

function csFor(role: PlayerRole, seconds: number, rng: Rng, ahead: boolean, aram: boolean): number {
  const minutes = seconds / 60;
  const base = aram
    ? 2.2
    : role === "Soporte"
      ? 0.85
      : role === "Jungla"
        ? 5.5
        : role === "Top"
          ? 6.5
          : role === "Mid"
            ? 6.8
            : 7.3;
  const mood = ahead ? 0.25 : -0.35;
  return Math.max(6, Math.round((base + mood + (rng() - 0.5)) * minutes));
}

function damageFor(role: PlayerRole, seconds: number, rng: Rng, ahead: boolean, aram: boolean): number {
  const minutes = seconds / 60;
  const base = aram ? 1500 : role === "Soporte" ? 380 : role === "Jungla" ? 520 : role === "ADC" ? 700 : 610;
  return Math.round(base * minutes * (ahead ? 1.05 : 0.82) * (0.85 + rng() * 0.35));
}

function kdaRoll(rng: Rng, ahead: boolean): { kills: number; deaths: number; assists: number } {
  return {
    kills: ahead ? 2 + Math.floor(rng() * 9) : Math.floor(rng() * 6),
    deaths: ahead ? 1 + Math.floor(rng() * 5) : 3 + Math.floor(rng() * 8),
    assists: Math.floor(rng() * (ahead ? 13 : 8)),
  };
}

function targetTeamKills(kills: number, assists: number, kp: number): number {
  if (kp <= 0) return kills + 6;
  return Math.max(kills + assists, Math.round((kills + assists) / (kp / 100)));
}

function distributeKills(players: MatchParticipant[], remaining: number, rng: Rng) {
  if (players.length === 0) return;
  const weights = players.map(() => 0.4 + rng());
  const sum = weights.reduce((total, weight) => total + weight, 0);
  let used = 0;
  players.forEach((player, index) => {
    if (index === players.length - 1) {
      player.kills = Math.max(0, remaining - used);
      return;
    }
    const share = Math.min(
      remaining - used,
      Math.max(0, Math.round((weights[index] / sum) * remaining)),
    );
    player.kills = Math.min(18, share);
    used += player.kills;
  });
}

function pickLaneMates(mates: FrequentTeammate[], selfRole: PlayerRole, index: number): FrequentTeammate[] {
  const eligible = mates.filter((mate) => mate.usualRole !== selfRole);
  if (eligible.length === 0) return [];
  const first = eligible[index % eligible.length];
  const second = eligible[(index + 3) % eligible.length];
  return first.riotId === second.riotId ? [first] : [first, second];
}

function materialize(
  script: PlayerScript,
  index: number,
  riotId: string,
  region: string,
  profileIconId: number,
  mates: FrequentTeammate[],
  now: number,
): MatchHistoryMatch {
  const rng = mulberry32(hash(`${riotId}|${region}|match|${index}`));
  const selfChamp = requireChamp(script.championKey);
  const aram = script.queue === "ARAM";
  const selfTeam: 100 | 200 = index % 2 === 0 ? 100 : 200;
  const usedNames = new Set<string>([
    riotId.toLowerCase(),
    ...mates.map((mate) => mate.riotId.toLowerCase()),
  ]);
  const usedChamps = new Set<string>([selfChamp.key]);
  const laneMates = aram ? [] : pickLaneMates(mates, selfChamp.role, index);
  const participants: MatchParticipant[] = [];

  const makeGenerated = (
    side: 100 | 200,
    role: PlayerRole,
    identity?: { riotId: string; profileIconId: number },
  ): MatchParticipant => {
    const champ = pickChamp(rng, role, usedChamps, aram);
    const ahead = (side === selfTeam) === script.win;
    const rolled = kdaRoll(rng, ahead);
    return {
      riotId: identity?.riotId ?? nextName(rng, usedNames),
      region,
      championId: champ.id,
      championName: champ.name,
      championKey: champ.key,
      teamId: side,
      role: aram ? champ.role : role,
      kills: rolled.kills,
      deaths: rolled.deaths,
      assists: rolled.assists,
      cs: csFor(role, script.durationSeconds, rng, ahead, aram),
      damage: damageFor(role, script.durationSeconds, rng, ahead, aram),
      items: pickItems(champ.role, rng),
      spells: spellsFor(champ.role, rng, aram),
      profileIconId: identity?.profileIconId ?? iconFor(rng),
      isSelf: false,
    };
  };

  for (const side of [100, 200] as const) {
    if (aram) {
      for (let slot = 0; slot < 5; slot++) {
        const isSelf = side === selfTeam && slot === 0;
        if (isSelf) {
          participants.push({
            riotId,
            region,
            championId: selfChamp.id,
            championName: selfChamp.name,
            championKey: selfChamp.key,
            teamId: side,
            role: selfChamp.role,
            kills: script.kills,
            deaths: script.deaths,
            assists: script.assists,
            cs: script.cs,
            damage: script.damage,
            items: padItems(script.items),
            spells: script.spells,
            profileIconId,
            isSelf: true,
          });
          continue;
        }
        const mate = side === selfTeam ? mates[(index + slot) % mates.length] : undefined;
        const identity =
          mate && slot <= 2
            ? { riotId: mate.riotId, profileIconId: mate.profileIconId }
            : undefined;
        if (identity) usedNames.add(identity.riotId.toLowerCase());
        participants.push(makeGenerated(side, ROLES[slot], identity));
      }
      continue;
    }

    for (const role of ROLES) {
      const isSelf = side === selfTeam && role === selfChamp.role;
      if (isSelf) {
        participants.push({
          riotId,
          region,
          championId: selfChamp.id,
          championName: selfChamp.name,
          championKey: selfChamp.key,
          teamId: side,
          role,
          kills: script.kills,
          deaths: script.deaths,
          assists: script.assists,
          cs: script.cs,
          damage: script.damage,
          items: padItems(script.items),
          spells: script.spells,
          profileIconId,
          isSelf: true,
        });
        continue;
      }
      const mate =
        side === selfTeam
          ? laneMates.find((candidate) => candidate.usualRole === role)
          : undefined;
      participants.push(
        makeGenerated(
          side,
          role,
          mate ? { riotId: mate.riotId, profileIconId: mate.profileIconId } : undefined,
        ),
      );
    }
  }

  const self = participants.find((player) => player.isSelf);
  if (!self) throw new Error("Match is missing the searched player");
  const allies = participants.filter((player) => player.teamId === self.teamId && !player.isSelf);
  const remaining = Math.max(0, targetTeamKills(script.kills, script.assists, script.kp) - script.kills);
  distributeKills(allies, remaining, rng);
  const teamKills = participants
    .filter((player) => player.teamId === self.teamId)
    .reduce((sum, player) => sum + player.kills, 0);
  const killParticipation =
    teamKills > 0 ? Math.round(((script.kills + script.assists) / teamKills) * 100) : 0;

  return {
    matchId: `mock-${hash(`${riotId}|${region}`).toString(16)}-${index + 1}`,
    queue: script.queue,
    queueId: QUEUE_ID[script.queue],
    win: script.win,
    championId: selfChamp.id,
    championName: selfChamp.name,
    championKey: selfChamp.key,
    kills: script.kills,
    deaths: script.deaths,
    assists: script.assists,
    cs: script.cs,
    csPerMin: csPerMin(script.cs, script.durationSeconds),
    killParticipation,
    damage: script.damage,
    durationSeconds: script.durationSeconds,
    playedAt: new Date(now - script.hoursAgo * 3_600_000).toISOString(),
    items: padItems(script.items),
    spells: script.spells,
    participants,
  };
}

function genericScript(index: number, rng: Rng): PlayerScript {
  const queue = GENERIC_QUEUES[index] ?? "Solo/Duo";
  const aram = queue === "ARAM";
  const keys = aram ? ARAM_KEYS : SR_KEYS;
  const championKey = keys[Math.floor(rng() * keys.length)];
  const champ = requireChamp(championKey);
  const win = rng() > 0.46;
  const rolled = kdaRoll(rng, win);
  const durationSeconds =
    (aram ? 15 : 25) * 60 + Math.floor(rng() * (aram ? 7 : 14) * 60);
  const cs = csFor(champ.role, durationSeconds, rng, win, aram);
  return {
    queue,
    win,
    championKey,
    kills: rolled.kills,
    deaths: rolled.deaths,
    assists: rolled.assists,
    durationSeconds,
    hoursAgo: 3 + index * 9 + Math.floor(rng() * 4),
    cs,
    damage: damageFor(champ.role, durationSeconds, rng, win, aram),
    kp: 35 + Math.floor(rng() * 40),
    items: pickItems(champ.role, rng),
    spells: spellsFor(champ.role, rng, aram),
  };
}

function balanceQueues(scripts: PlayerScript[]) {
  for (const queue of ["Solo/Duo", "Flex", "ARAM"] as const) {
    const rows = scripts.filter((script) => script.queue === queue);
    if (rows.length === 0) continue;
    if (rows.every((script) => script.win)) rows[rows.length - 1].win = false;
    if (rows.every((script) => !script.win)) rows[0].win = true;
  }
}

export function buildTeammates(riotId: string, region: string, now = Date.now()): FrequentTeammate[] {
  const cleaned = riotId.trim();
  const platform = region.trim().toLowerCase();
  if (isLolesvida(cleaned, platform)) {
    return LOLESVIDA_MATES.map((mate) => {
      const winrate = winrateOf(mate.wins, mate.losses);
      return {
        riotId: mate.riotId,
        region: platform,
        profileIconId: mate.profileIconId,
        gamesTogether: mate.gamesTogether,
        wins: mate.wins,
        losses: mate.losses,
        winrate,
        usualRole: mate.usualRole,
        tag: duoTagFor(winrate),
        lastPlayedTogetherAt: new Date(now - mate.hoursAgo * 3_600_000).toISOString(),
      };
    });
  }

  const rng = mulberry32(hash(`${cleaned}|${platform}|mates`));
  const used = new Set<string>([cleaned.toLowerCase()]);
  const roles: PlayerRole[] = ["Soporte", "Jungla", "Mid", "ADC", "Top", "Soporte", "Jungla", "ADC"];
  const games = [22, 20, 18, 16, 14, 12, 10, 8];
  const wins = [15, 12, 9, 8, 5, 8, 4, 4];
  return games.map((count, index) => {
    const winCount = wins[index];
    const losses = count - winCount;
    const winrate = winrateOf(winCount, losses);
    return {
      riotId: nextName(rng, used),
      region: platform,
      profileIconId: PROFILE_ICON_IDS[(index * 3 + Math.floor(rng() * 2)) % PROFILE_ICON_IDS.length],
      gamesTogether: count,
      wins: winCount,
      losses,
      winrate,
      usualRole: roles[index],
      tag: duoTagFor(winrate),
      lastPlayedTogetherAt: new Date(now - (6 + index * 20) * 3_600_000).toISOString(),
    };
  });
}

export function buildMatchHistory(
  riotId: string,
  region: string,
  profileIconId = 29,
  teammates?: FrequentTeammate[],
  now = Date.now(),
): MatchHistoryMatch[] {
  const cleaned = riotId.trim();
  const platform = region.trim().toLowerCase();
  const mates = teammates ?? buildTeammates(cleaned, platform, now);
  const scripts = isLolesvida(cleaned, platform)
    ? LOLESVIDA_SCRIPTS
    : GENERIC_QUEUES.map((_, index) =>
        genericScript(index, mulberry32(hash(`${cleaned}|${platform}|script|${index}`))),
      );
  if (!isLolesvida(cleaned, platform)) balanceQueues(scripts);
  return scripts
    .map((script, index) =>
      materialize(script, index, cleaned, platform, profileIconId, mates, now),
    )
    .sort((a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime());
}

export function buildProfileModules(
  riotId: string,
  region: string,
  profileIconId = 29,
  now = Date.now(),
): { matchHistory: MatchHistoryMatch[]; teammates: FrequentTeammate[] } {
  const teammates = buildTeammates(riotId, region, now);
  const matchHistory = buildMatchHistory(riotId, region, profileIconId, teammates, now);
  return { matchHistory, teammates };
}
