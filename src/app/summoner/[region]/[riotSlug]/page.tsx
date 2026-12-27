import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { DashboardView } from "@/components/DashboardView";
import { regionLabel } from "@/lib/regions";
import { siteUrl } from "@/lib/site-url";
import { parseRiotSlug } from "@/lib/summoner-url";

type Props = {
  params: Promise<{ region: string; riotSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, riotSlug } = await params;
  let title = "Perfil";
  let description =
    "Resumen post-partida: pool real, tilt, retos e impacto de parche.";
  try {
    const { gameName, tagLine } = parseRiotSlug(riotSlug);
    const riotId = `${gameName}#${tagLine}`;
    title = `${riotId} · ${regionLabel(region)}`;
    description = `Pool real, tilt/sesiones, retos y parche para ${riotId} (${regionLabel(region)}).`;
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
      locale: "es_MX",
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
  let riotId: string;
  try {
    const { gameName, tagLine } = parseRiotSlug(riotSlug);
    riotId = `${gameName}#${tagLine}`;
  } catch {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-xl font-semibold text-[var(--text)]">
            Enlace inválido
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Usa el formato /summoner/región/Nombre-TAG
          </p>
        </main>
      </div>
    );
  }

  return (
    <DashboardView
      riotId={riotId}
      region={decodeURIComponent(region).toLowerCase()}
    />
  );
}
