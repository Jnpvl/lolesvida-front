import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "lolesvida — rendimiento post-partida";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#FAFAFA",
          padding: 64,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 700,
            color: "#111827",
          }}
        >
          lolesvida
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 20,
            fontSize: 52,
            fontWeight: 700,
            color: "#111827",
            lineHeight: 1.15,
          }}
        >
          Rendimiento post-partida
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 20,
            fontSize: 26,
            color: "#6B7280",
          }}
        >
          Pool real, tilt, retos e impacto del parche desde tu Riot ID.
        </div>
      </div>
    ),
    { ...size },
  );
}
