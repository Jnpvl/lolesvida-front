import { championIconUrl, itemIconUrl, PATCH_DISPLAY } from "./ddragon";
import { CHAMP_BY_KEY } from "./game-catalog";

export type PatchChangeKind = "Buff" | "Nerf" | "Ajuste" | "Objeto";
export type PatchFilter = "Todos" | "Buffs" | "Nerfs" | "Ajustes" | "Objetos";

export const PATCH_FILTERS: PatchFilter[] = [
  "Todos",
  "Buffs",
  "Nerfs",
  "Ajustes",
  "Objetos",
];

export type PatchChange = {
  id: string;
  kind: PatchChangeKind;
  name: string;
  /** Data Dragon champion key when this is a champion change. */
  championKey?: string;
  iconUrl: string;
  changes: string[];
  metaImpact: string;
};

type ChampSeed = {
  key: string;
  kind: Exclude<PatchChangeKind, "Objeto">;
  changes: string[];
  metaImpact: string;
};

type ItemSeed = {
  id: number;
  name: string;
  changes: string[];
  metaImpact: string;
};

const CHAMP_SEEDS: ChampSeed[] = [
  {
    key: "Fizz",
    kind: "Buff",
    changes: [
      "E — Juguetón / Travesura: daño base +5 / +10 / +15 / +20 / +25.",
      "Q — Pinchazo: ratio AP 55% → 60%.",
    ],
    metaImpact:
      "Recupera presión en skirmishes tempranos; sube un peldaño en mid assassin.",
  },
  {
    key: "Ashe",
    kind: "Buff",
    changes: [
      "W — Descarga: CD 18/15/12/9/6 → 16/13.5/11/8.5/6.",
      "Pasiva — Escarcha: ralentización base 20% → 22%.",
    ],
    metaImpact:
      "Más poke y control de waves; refuerza ADC utility en Solo/Duo.",
  },
  {
    key: "Jinx",
    kind: "Buff",
    changes: [
      "Q — ¡Cambiazo!: AS bonus en cohete +5% en todos los rangos.",
      "W — ¡Zap!: coste de maná −10.",
    ],
    metaImpact:
      "Mejor scaling de DPS a media partida; sigue fuerte en late hypercarry.",
  },
  {
    key: "Ahri",
    kind: "Buff",
    changes: [
      "Q — Orbe del engaño: daño de vuelta +10 en rangos 1–3.",
      "E — Encanto: duración 1.4s → 1.5s.",
    ],
    metaImpact:
      "Más autoridad en lane y roam; consolida su puesto alto en mid.",
  },
  {
    key: "Thresh",
    kind: "Buff",
    changes: [
      "E — Flagelo: ralentización +5% en todos los rangos.",
      "Q — Sentencia de muerte: CD −0.5s en rangos 1–3.",
    ],
    metaImpact:
      "Mejor engage temprano; sube el floor de soportes playmaking.",
  },
  {
    key: "Galio",
    kind: "Nerf",
    changes: [
      "W — Escudo de Durand: escudo −8% vs daño mágico.",
      "Pasiva — Golpe colosal: ratio de AP 50% → 45%.",
    ],
    metaImpact:
      "Menos tankiness vs mid burst; pierde matchups favorables vs assassins.",
  },
  {
    key: "Sett",
    kind: "Nerf",
    changes: [
      "W — Hay que hacerse grandes: daño verdadero máximo −5%.",
      "Q — Puñetazos de cuatro dedos: bonus AD −3 en rangos bajos.",
    ],
    metaImpact:
      "Frena all-ins de top; baja un poco su presencia en Blind/Flex.",
  },
  {
    key: "Yasuo",
    kind: "Nerf",
    changes: [
      "Q — Tempestad de acero: daño base −3 / −3 / −3 / −3 / −3.",
      "Escudo de pasiva: absorción −10 en niveles 1–6.",
    ],
    metaImpact:
      "Lane más castigable; sigue viable pero con mayor riesgo temprano.",
  },
  {
    key: "LeeSin",
    kind: "Nerf",
    changes: [
      "Q — Onda sónica: daño base −10 en rangos 1–3.",
      "E — Grito resonante: slow −5%.",
    ],
    metaImpact:
      "Menos snowball de jungla early; abre espacio a clears más seguros.",
  },
  {
    key: "Malzahar",
    kind: "Ajuste",
    changes: [
      "E — Visiones maléficas: daño/s +4; duración −0.25s.",
      "R — Agarre del vacío: CD 120/100/80 → 130/110/90.",
    ],
    metaImpact:
      "Más pressure de wave, menos reliability de R; perfil más de sidelane.",
  },
  {
    key: "Sylas",
    kind: "Ajuste",
    changes: [
      "W — Reyes asesinos: curación −5%; daño +8 en rangos medios.",
      "E — Absorción / Abducción: dash speed +5%.",
    ],
    metaImpact:
      "Menos sustain, más burst de skirmish; favorece estilos agresivos.",
  },
  {
    key: "Orianna",
    kind: "Ajuste",
    changes: [
      "Q — Ataque de mando: misil speed +40.",
      "W — Distorsión de mando: radio −25; daño +5.",
    ],
    metaImpact:
      "Combos más nítidos en pelea; menos zona controlada en teamfights.",
  },
  {
    key: "Vi",
    kind: "Ajuste",
    changes: [
      "Q — Rompebóvedas: cargo mínimo 0.4s → 0.35s.",
      "R — Cesárea: knockup duration −0.1s.",
    ],
    metaImpact:
      "Engage más fluido, ultimates algo menos disruptivos en 5v5.",
  },
  {
    key: "Kaisa",
    kind: "Ajuste",
    changes: [
      "Pasiva — Plasma: stacks para evolve W: 100 → 95.",
      "Q — Lluvia de Icathia: daño por misil −1 en rangos 1–2.",
    ],
    metaImpact:
      "Evolve más temprano a costa de un pelín de DPS early.",
  },
];

const ITEM_SEEDS: ItemSeed[] = [
  {
    id: 3157,
    name: "Reloj de arena de Zhonya",
    changes: ["Armadura +5.", "Activo: duración de stasis 2.5s → 2.75s."],
    metaImpact:
      "Más perdón en mid/ADC AP; sube el valor de builds glass-cannon.",
  },
  {
    id: 3089,
    name: "Sombrero mortal de Rabadon",
    changes: ["Coste −100 oro.", "Bonus AP 35% → 40%."],
    metaImpact:
      "Acelera el spike de AP late; favorece mages que cierran con 3+ ítems.",
  },
  {
    id: 3031,
    name: "Filo del infinito",
    changes: ["Crítico bonus 40% → 35%.", "AD +5."],
    metaImpact:
      "Menos explosión de crit puro; ADC crit siguen fuertes con más AD base.",
  },
  {
    id: 3078,
    name: "Fuerza de trinidad",
    changes: ["Spellblade: 200% AD base → 190% AD base.", "MS +2%."],
    metaImpact:
      "Ligera reducción de burst de Sheen; un poco más de kite/mobility.",
  },
  {
    id: 6655,
    name: "Tormento de Liandry",
    changes: [
      "Daño quemadura vs campeones +1% VIDA máxima / 3s.",
      "Coste +50 oro.",
    ],
    metaImpact:
      "Refuerza DoT mages (Brand, Malzahar, Swain) a costa de timing.",
  },
];

function champChange(seed: ChampSeed): PatchChange {
  const champ = CHAMP_BY_KEY[seed.key];
  return {
    id: `champ-${seed.key}`,
    kind: seed.kind,
    name: champ?.name ?? seed.key,
    championKey: seed.key,
    iconUrl: championIconUrl(seed.key),
    changes: seed.changes,
    metaImpact: seed.metaImpact,
  };
}

function itemChange(seed: ItemSeed): PatchChange {
  return {
    id: `item-${seed.id}`,
    kind: "Objeto",
    name: seed.name,
    iconUrl: itemIconUrl(seed.id),
    changes: seed.changes,
    metaImpact: seed.metaImpact,
  };
}

export const PATCH_NOTES = {
  version: PATCH_DISPLAY,
  headline: `Parche ${PATCH_DISPLAY}: mid assassins y utility ADC suben; tanks de engage y Yasuo pierden un poco de margen.`,
  summary:
    "Riot ajusta el ritmo de midlane y el late de crit. Los buffs a Fizz, Ahri y Ashe empujan un meta más de skirmish y poke, mientras Galio, Sett y Lee Sin ceden presencia early. Ítems de AP reciben un empujón de spike; Infinito se recalibra.",
  changes: [
    ...CHAMP_SEEDS.map(champChange),
    ...ITEM_SEEDS.map(itemChange),
  ] satisfies PatchChange[],
};

export function matchesPatchFilter(
  change: PatchChange,
  filter: PatchFilter,
): boolean {
  if (filter === "Todos") return true;
  if (filter === "Buffs") return change.kind === "Buff";
  if (filter === "Nerfs") return change.kind === "Nerf";
  if (filter === "Ajustes") return change.kind === "Ajuste";
  return change.kind === "Objeto";
}

export function kindBadgeClass(kind: PatchChangeKind): string {
  if (kind === "Buff") return "text-[var(--good)] bg-[var(--good)]/10";
  if (kind === "Nerf") return "text-[var(--bad)] bg-[var(--bad)]/10";
  if (kind === "Ajuste") return "text-[var(--warn)] bg-[var(--warn)]/10";
  return "text-[var(--accent)] bg-[var(--accent)]/10";
}
