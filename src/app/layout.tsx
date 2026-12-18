import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeScript } from "@/components/theme/theme-script";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalHeader } from "@/components/LegalHeader";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const site =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:5173";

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
    locale: "es_ES",
    siteName: "lolesvida",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${inter.variable} antialiased`}>
        <ThemeProvider>
          <LegalHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
