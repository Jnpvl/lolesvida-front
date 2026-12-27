import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ChampionDetailView } from "@/components/champion/ChampionDetailView";
import {
  findChampion,
  loadChampionIndex,
  loadChampionProfile,
} from "@/lib/riot/ddragon-index";
import { loadPatchNotes } from "@/lib/riot/patch-notes";

type Props = { params: Promise<{ slug: string }> };

/** Null when Data Dragon is unreachable, `undefined` when the champion does not exist. */
async function resolveChampion(slug: string) {
  const index = await loadChampionIndex();
  if (!index) return null;
  return findChampion(index, decodeURIComponent(slug)) ?? undefined;
}

export async function generateStaticParams() {
  const index = await loadChampionIndex();
  return (index?.list ?? []).map((champ) => ({ slug: champ.key.toLowerCase() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const champ = await resolveChampion((await params).slug);
  if (!champ) return { title: "Campeón" };
  return {
    title: `${champ.name} — builds y habilidades`,
    description: `Builds de jugadores Retador, enfrentamientos, habilidades y cambios del parche de ${champ.name}.`,
  };
}

export default async function ChampionPage({ params }: Props) {
  const champ = await resolveChampion((await params).slug);
  if (champ === undefined) notFound();
  const [champion, notes] = await Promise.all([
    champ ? loadChampionProfile(champ.key) : null,
    loadPatchNotes(),
  ]);
  if (!champion) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h1 className="text-xl font-semibold text-[var(--text)]">
            Data Dragon no responde
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            No se pudo leer la ficha del campeón. Recarga la página en unos
            minutos.
          </p>
        </main>
      </div>
    );
  }
  return <ChampionDetailView champion={champion} notes={notes} />;
}
