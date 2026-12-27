import { ImageResponse } from "next/og";
import { parsePlatform, regionLabel } from "@/lib/regions";
import { loadDashboardPayload } from "@/lib/riot/dashboard";
import { parseRiotSlug } from "@/lib/summoner-url";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Perfil de invocador en lolesvida";

const OG_MATCHES = 20;

type Props = {
  params: Promise<{ region: string; riotSlug: string }>;
};

type Card = { riotId: string; region: string; lines: string[]; trap?: string };

/** Real numbers only. Without them the image says what the page is about. */
async function loadCard(region: string, riotSlug: string): Promise<Card> {
  const card: Card = {
    riotId: "Perfil de invocador",
    region: "",
    lines: ["Pool real, tilt, retos e impacto del parche desde su Riot ID."],
  };
  try {
    const { gameName, tagLine } = parseRiotSlug(riotSlug);
    card.riotId = `${gameName}#${tagLine}`;
    const platform = parsePlatform(decodeURIComponent(region));
    if (!platform) return card;
    card.region = regionLabel(platform);
    const data = await loadDashboardPayload(card.riotId, platform, {
      matchCount: OG_MATCHES,
      light: true,
    });
    card.riotId = data.meta.riotId;
    const top = data.pool.all.slice(0, 3);
    if (top.length === 0) return card;
    const trap = data.pool.traps[0];
    return {
      ...card,
      lines: [
        data.meta.briefSummary,
        `Más jugados: ${top.map((row) => `${row.championName} (${row.wins}V–${row.games - row.wins}D)`).join(" · ")}`,
      ],
      trap: trap && `Pick trampa: ${trap.championName} (${trap.winrate}% WR)`,
    };
  } catch {
    return card;
  }
}

export default async function OgImage({ params }: Props) {
  const { region, riotSlug } = await params;
  const card = await loadCard(region, riotSlug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#FAFAFA",
          padding: 48,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            border: "2px solid #E5E7EB",
            background: "#FFFFFF",
            padding: 40,
          }}
        >
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#111827" }}>
            lolesvida
          </div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 40, fontWeight: 700, color: "#111827" }}>
            {card.riotId}
          </div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 22, color: "#4B5563" }}>
            {card.region}
          </div>
          {card.lines.map((line) => (
            <div key={line} style={{ display: "flex", marginTop: 24, fontSize: 26, color: "#111827" }}>
              {line}
            </div>
          ))}
          {card.trap ? (
            <div style={{ display: "flex", marginTop: 24, fontSize: 24, color: "#B91C1C" }}>
              {card.trap}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 14, color: "#4B5563" }}>
          Sin respaldo de Riot Games. Riot Games y sus propiedades son marcas de Riot Games, Inc.
        </div>
      </div>
    ),
    { ...size },
  );
}
