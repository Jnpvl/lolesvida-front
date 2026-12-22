import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChampionDetailView } from "@/components/champion/ChampionDetailView";
import { getChampionDetail } from "@/lib/champion-detail";
import { resolveChampionKey } from "@/lib/champion-path";
import { CHAMPS } from "@/lib/game-catalog";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CHAMPS.map((champ) => ({ slug: champ.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const key = resolveChampionKey(slug);
  const detail = key ? getChampionDetail(key) : null;
  if (!key) {
    return { title: "Campeón" };
  }
  if (!detail) {
    return { title: `${key} — build y counters` };
  }
  return {
    title: `${detail.championName} — build y counters`,
    description: `Build, runas, habilidades y counters de ${detail.championName} en el meta actual.`,
  };
}

export default async function ChampionPage({ params }: Props) {
  const { slug } = await params;
  const key = resolveChampionKey(slug);
  if (!key) notFound();
  return <ChampionDetailView championKey={key} />;
}
