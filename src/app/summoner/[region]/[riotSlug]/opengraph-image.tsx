import { ImageResponse } from "next/og";
import { fetchDashboard, type DashboardResponse } from "@/lib/api";
import { buildMockDashboard } from "@/lib/mock-dashboard";
import { parseRiotSlug } from "@/lib/summoner-url";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = {
  params: Promise<{ region: string; riotSlug: string }>;
};

function describe(data: DashboardResponse) {
  const mains = (data.pool?.mains ?? []).slice(0, 3);
  const mainsLine =
    mains.length > 0
      ? mains.map((m) => `${m.championName} ${m.winrate}%`).join(" · ")
      : "Sin mains clasificados";
  const trap = data.pool?.traps?.[0];
  const trapLine = trap
    ? `Pick trampa: ${trap.championName} (${trap.winrate}% WR)`
    : "Sin pick trampa destacado";
  return {
    mainsLine,
    trapLine,
    stopRule:
      data.tilt?.stopRule ||
      "Busca un perfil en lolesvida para ver tu regla de paro.",
  };
}

/** Live dashboard when the API is configured; mock profile if it is missing or fails. */
async function loadProfile(
  riotId: string,
  region: string,
): Promise<DashboardResponse> {
  const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!api) return buildMockDashboard(riotId, region);
  try {
    return await fetchDashboard(riotId, region);
  } catch {
    return buildMockDashboard(riotId, region);
  }
}

export default async function OgImage({ params }: Props) {
  const { region, riotSlug } = await params;
  const platform = decodeURIComponent(region).toLowerCase();
  let riotId = "Riot ID";
  let stopRule = "Busca un perfil en lolesvida para ver tu regla de paro.";
  let mainsLine = "Top mains pendientes";
  let trapLine = "Sin pick trampa destacado";

  try {
    const { gameName, tagLine } = parseRiotSlug(riotSlug);
    riotId = `${gameName}#${tagLine}`;
    const lines = describe(await loadProfile(riotId, platform));
    mainsLine = lines.mainsLine;
    trapLine = lines.trapLine;
    stopRule = lines.stopRule;
  } catch {
    /* slug inválido: copy genérico */
  }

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
            {riotId}
          </div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 22, color: "#6B7280" }}>
            {platform.toUpperCase()}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 22, color: "#111827" }}>
            Mains: {mainsLine}
          </div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 22, color: "#DC2626" }}>
            {trapLine}
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 20, color: "#374151" }}>
            {stopRule}
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 14, color: "#9CA3AF" }}>
          Not endorsed by Riot Games. Trademarks of Riot Games, Inc.
        </div>
      </div>
    ),
    { ...size },
  );
}
