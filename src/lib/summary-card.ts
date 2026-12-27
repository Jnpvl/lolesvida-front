import type { DashboardResponse } from "./api";
import { regionLabel } from "./regions";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

/** Draw a clean shareable summary card and return a PNG blob. */
export async function renderSummaryPng(
  data: DashboardResponse,
): Promise<Blob> {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  // Light, clean card (readable on socials)
  ctx.fillStyle = "#FAFAFA";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(40, 40, width - 80, height - 80);
  ctx.strokeStyle = "#E5E7EB";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, width - 80, height - 80);

  ctx.fillStyle = "#111827";
  ctx.font = "600 36px Inter, system-ui, sans-serif";
  ctx.fillText("lolesvida", 72, 110);

  ctx.fillStyle = "#4B5563";
  ctx.font = "500 22px Inter, system-ui, sans-serif";
  ctx.fillText(
    `${data.meta.riotId}  ·  ${regionLabel(data.meta.region)}${data.meta.patchVersion ? `  ·  Parche ${data.meta.patchVersion}` : ""}`,
    72,
    150,
  );

  // Top 3 mains
  ctx.fillStyle = "#111827";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("Top mains reales", 72, 210);

  const mains = data.pool.mains.slice(0, 3);
  ctx.font = "500 22px Inter, system-ui, sans-serif";
  if (mains.length === 0) {
    ctx.fillStyle = "#4B5563";
    ctx.fillText("Aún no hay mains clasificados", 72, 250);
  } else {
    mains.forEach((m, i) => {
      ctx.fillStyle = "#111827";
      ctx.fillText(
        `${i + 1}. ${m.championName}  —  ${m.winrate}% WR · ${m.games} partidas`,
        72,
        250 + i * 36,
      );
    });
  }

  // Trap pick
  const trap = data.pool.traps[0];
  ctx.fillStyle = "#111827";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("Pick trampa", 72, 380);
  ctx.font = "500 22px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#B91C1C";
  ctx.fillText(
    trap
      ? `${trap.championName} · ${trap.winrate}% WR en ${trap.games} partidas`
      : "Ningún pick trampa destacado",
    72,
    418,
  );

  // Stop rule
  ctx.fillStyle = "#111827";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("Regla de paro de tilt", 72, 480);
  ctx.fillStyle = "#374151";
  ctx.font = "500 20px Inter, system-ui, sans-serif";
  wrapText(ctx, data.tilt.stopRule, 72, 518, width - 160, 28);

  // Disclaimer
  ctx.fillStyle = "#4B5563";
  ctx.font = "400 14px Inter, system-ui, sans-serif";
  ctx.fillText(
    "Sin respaldo de Riot Games. Riot Games y sus propiedades son marcas de Riot Games, Inc.",
    72,
    height - 56,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("PNG failed"))),
      "image/png",
    );
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
