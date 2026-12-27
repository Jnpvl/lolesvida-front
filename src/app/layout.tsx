import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PatchProvider } from "@/components/PatchProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeScript } from "@/components/theme/theme-script";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalHeader } from "@/components/LegalHeader";
import { loadPatchRelease } from "@/lib/riot/patch-notes";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/** Keeps the official patch name fresh on every static page. */
export const revalidate = 1800;

const site = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: {
    default: "lolesvida — rendimiento post-partida de League of Legends",
    template: "%s | lolesvida",
  },
  description:
    "Analiza tu pool real, tilt y sesiones, retos e impacto del parche a partir de tu Riot ID. Solo análisis post-partida.",
  keywords: [
    "League of Legends",
    "Riot ID",
    "winrate",
    "tilt",
    "campeón",
    "parche",
    "lolesvida",
  ],
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "lolesvida",
    url: site,
    title: "lolesvida — rendimiento post-partida",
    description:
      "Pool real, tilt/sesiones, retos e impacto de parche desde tu Riot ID.",
  },
  twitter: {
    card: "summary_large_image",
    title: "lolesvida — rendimiento post-partida",
    description:
      "Pool real, tilt/sesiones, retos e impacto de parche desde tu Riot ID.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const release = await loadPatchRelease();
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${inter.variable} flex min-h-dvh flex-col antialiased`}>
        <ThemeProvider>
          <PatchProvider version={release?.version ?? null}>
            <div className="flex-1">
              <LegalHeader />
              {children}
            </div>
            <SiteFooter />
          </PatchProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
