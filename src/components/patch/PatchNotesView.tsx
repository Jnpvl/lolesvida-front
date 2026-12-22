"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AssetIcon } from "@/components/AssetIcon";
import { championPath } from "@/lib/champion-path";
import { DDRAGON_VERSION, PATCH_DISPLAY } from "@/lib/ddragon";
import {
  kindBadgeClass,
  matchesPatchFilter,
  PATCH_FILTERS,
  PATCH_NOTES,
  type PatchFilter,
} from "@/lib/patch-notes";

function filterButtonClass(active: boolean) {
  return `rounded px-2.5 py-1.5 text-xs transition sm:px-3 sm:text-sm ${
    active
      ? "bg-[var(--accent)] text-white"
      : "text-[var(--muted)] hover:text-[var(--text)]"
  }`;
}

export function PatchNotesView() {
  const [filter, setFilter] = useState<PatchFilter>("Todos");

  const changes = useMemo(
    () => PATCH_NOTES.changes.filter((change) => matchesPatchFilter(change, filter)),
    [filter],
  );

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 max-w-3xl">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            Parche {PATCH_DISPLAY}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Resumen ejecutivo · Data Dragon {DDRAGON_VERSION}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text)]">
            {PATCH_NOTES.headline}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            {PATCH_NOTES.summary}
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-[var(--muted)]">
            Categoría
          </span>
          <div
            className="inline-flex max-w-full flex-wrap rounded-md border border-[var(--border)] bg-[var(--bg)] p-0.5"
            role="group"
            aria-label="Filtro de cambios"
          >
            {PATCH_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={filterButtonClass(filter === item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {changes.length === 0 ? (
          <p className="rounded-md border border-dashed border-[var(--border)] px-4 py-10 text-center text-sm text-[var(--muted)]">
            Sin cambios en esta categoría.
          </p>
        ) : (
          <ul className="space-y-3">
            {changes.map((change) => {
              const body = (
                <>
                  <div className="flex min-w-0 items-start gap-3">
                    <AssetIcon
                      src={change.iconUrl}
                      alt=""
                      size={40}
                      rounded="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-[var(--text)]">
                          {change.name}
                        </p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${kindBadgeClass(change.kind)}`}
                        >
                          {change.kind}
                        </span>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm text-[var(--text)]">
                        {change.changes.map((line) => (
                          <li key={line} className="leading-snug">
                            {line}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        <span className="font-medium text-[var(--text)]">
                          Meta:{" "}
                        </span>
                        {change.metaImpact}
                      </p>
                    </div>
                  </div>
                </>
              );

              return (
                <li
                  key={change.id}
                  className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-3 sm:px-4"
                >
                  {change.championKey ? (
                    <Link
                      href={championPath(change.championKey)}
                      className="block transition hover:opacity-95"
                    >
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
