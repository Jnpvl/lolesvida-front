import type { Metadata } from "next";
import { DashboardView } from "@/components/DashboardView";
import { siteUrl } from "@/lib/site-url";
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

  const site = siteUrl();
  const path = `/summoner/${encodeURIComponent(region)}/${encodeURIComponent(riotSlug)}`;
  const pageUrl = `${site}${path}`;
  const imageUrl = `${pageUrl}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "lolesvida",
      type: "website",
      locale: "es_ES",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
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
