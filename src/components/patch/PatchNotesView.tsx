"use client";

import { useState } from "react";
import { EmptyNotice } from "@/components/ErrorNotice";
import { FilterGroup } from "@/components/FilterGroup";
import type { PatchChange, PatchNotes } from "@/lib/patch-types";
import { PatchChangeCard } from "./PatchChangeCard";

type Filter = "all" | "champion" | "item" | PatchChange["kind"];

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "champion", label: "Campeones" },
  { value: "item", label: "Objetos" },
  { value: "Buff", label: "Buffs" },
  { value: "Nerf", label: "Nerfs" },
  { value: "Ajuste", label: "Ajustes" },
];

export function PatchNotesView({ notes }: { notes: PatchNotes }) {
  const [filter, setFilter] = useState<Filter>("all");
  const changes = notes.changes.filter(
    (change) =>
      filter === "all" || change.target === filter || change.kind === filter,
  );

  return (
    <>
      <div className="mb-4">
        <FilterGroup
          label="Categoría"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
          showLabel
        />
      </div>

      <h2 className="sr-only">Cambios de campeones y objetos</h2>
      {changes.length === 0 ? (
        <EmptyNotice>
          Las notas oficiales no traen cambios en esta categoría.
        </EmptyNotice>
      ) : (
        <ul className="space-y-3">
          {changes.map((change) => (
            <li key={change.id}>
              <PatchChangeCard change={change} />
            </li>
          ))}
        </ul>
      )}

      {notes.otherSections.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            También en las notas oficiales
          </h2>
          <ul className="mt-2 flex flex-wrap gap-x-5 text-sm">
            {notes.otherSections.map((section) => (
              <li key={section.id}>
                <a
                  href={`${notes.url}#patch-${section.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
