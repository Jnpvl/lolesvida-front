import type { Metadata } from "next";
import { DashboardView } from "@/components/DashboardView";
import { parseRiotSlug } from "@/lib/summoner-url";

type Props = {
  params: Promise<{ region: string; riotSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, riotSlug } = await params;
  let title = "lolesvida";
  let description =
    "Resumen post-partida: pool real, tilt, retos e impacto de parche.";
  try {
    const { gameName, tagLine } = parseRiotSlug(riotSlug);
    const riotId = `${gameName}#${tagLine}`;
    title = `${riotId} · ${region.toUpperCase()} | lolesvida`;
    description = `Pool real, tilt/sesiones, retos y parche para ${riotId} (${region.toUpperCase()}).`;
  } catch {
    /* keep defaults */
  }

  const site =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://127.0.0.1:5180";
  const path = `/summoner/${encodeURIComponent(region)}/${encodeURIComponent(riotSlug)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${site}${path}`,
      siteName: "lolesvida",
      type: "website",
      locale: "es_ES",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function SummonerPage({ params }: Props) {
  const { region, riotSlug } = await params;
  let gameName = "";
  let tagLine = "";
  try {
    ({ gameName, tagLine } = parseRiotSlug(riotSlug));
  } catch {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-[var(--text)]">
          Enlace inválido
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Usa el formato /summoner/región/Nombre-TAG
        </p>
      </main>
    );
  }

  const riotId = `${gameName}#${tagLine}`;

  return (
    <DashboardView
      initialRiotId={riotId}
      initialRegion={decodeURIComponent(region).toLowerCase()}
      autoLoad
      syncUrl={false}
    />
  );
}
