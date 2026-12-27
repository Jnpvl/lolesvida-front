"use client";

import { useState } from "react";
import type { DashboardResponse } from "@/lib/api";
import { absoluteSummonerUrl } from "@/lib/summoner-url";
import { downloadBlob, renderSummaryPng } from "@/lib/summary-card";

type Props = {
  data: DashboardResponse;
};

export function ShareActions({ data }: Props) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  async function copyLink() {
    const url = absoluteSummonerUrl(data.meta.region, data.meta.riotId);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia este enlace:", url);
    }
  }

  async function downloadPng() {
    setBusy(true);
    try {
      const blob = await renderSummaryPng(data);
      const safe = data.meta.riotId.replace(/[#\s]/g, "_");
      downloadBlob(blob, `lolesvida-${safe}.png`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contents">
      <button
        type="button"
        onClick={copyLink}
        aria-live="polite"
        className="h-10 min-w-[9.25rem] rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)]"
      >
        {copied ? "Enlace copiado" : "Compartir"}
      </button>
      <button
        type="button"
        onClick={downloadPng}
        disabled={busy}
        className="h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
      >
        {busy ? "Generando…" : "Descargar tarjeta PNG"}
      </button>
    </div>
  );
}
