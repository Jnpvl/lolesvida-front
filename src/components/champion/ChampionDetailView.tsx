import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { PatchChangeCard } from "@/components/patch/PatchChangeCard";
import { abilityIconUrl, championIconUrl } from "@/lib/ddragon";
import { PATCH_NOTES_URL, type PatchNotes } from "@/lib/patch-types";
import type { ChampionProfile } from "@/lib/riot/ddragon-index";
import { ChallengerBuildsPanel } from "./ChallengerBuildsPanel";

const TAGS_ES: Record<string, string> = {
  Assassin: "Asesino",
  Fighter: "Luchador",
  Mage: "Mago",
  Marksman: "Tirador",
  Support: "Soporte",
  Tank: "Tanque",
};

type Props = { champion: ChampionProfile; notes: PatchNotes | null };

export function ChampionDetailView({ champion, notes }: Props) {
  const changes = notes?.changes.filter(
    (change) => change.championKey === champion.key,
  );
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-start gap-4">
          <AssetIcon
            src={championIconUrl(champion.key)}
            alt=""
            size={64}
            rounded="md"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
              {champion.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {[
                champion.title,
                ...champion.tags.map((tag) => TAGS_ES[tag] ?? tag),
              ].join(" · ")}
            </p>
          </div>
          <Link
            href="/meta"
            className="inline-flex min-h-10 items-center text-sm text-[var(--accent)] hover:underline"
          >
            ← Meta
          </Link>
        </div>

        <ChallengerBuildsPanel
          championKey={champion.key}
          championName={champion.name}
        />

        <section>
          <h2 className="mb-3 text-sm font-semibold text-[var(--text)]">
            {notes ? `Cambios en el parche ${notes.version}` : "Cambios del parche"}
          </h2>
          {changes?.map((change) => (
            <PatchChangeCard key={change.id} change={change} linked={false} />
          ))}
          {changes?.length === 0 && (
            <p className="text-sm text-[var(--muted)]">
              {champion.name} no tiene cambios en la sección de campeones de las
              notas oficiales.
            </p>
          )}
          {!notes && (
            <p className="text-sm text-[var(--muted)]">
              No se pudieron leer las notas oficiales de Riot.
            </p>
          )}
          <a
            href={notes?.url ?? PATCH_NOTES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center text-sm text-[var(--accent)] underline-offset-4 hover:underline"
          >
            Ver las notas oficiales de Riot
          </a>
        </section>

        <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">
            Habilidades
          </h2>
          <ul className="space-y-4">
            {champion.abilities.map((ability) => (
              <li key={ability.slot} className="flex items-start gap-3">
                <AssetIcon
                  src={abilityIconUrl(ability.group, ability.image)}
                  alt=""
                  size={40}
                  rounded="md"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-[var(--text)]">
                    <span className="text-[var(--accent)]">{ability.slot}</span>{" "}
                    · {ability.name}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-[var(--muted)]">
                    {ability.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
