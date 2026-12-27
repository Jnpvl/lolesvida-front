import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { PatchNotesView } from "@/components/patch/PatchNotesView";
import { PATCH_NOTES_URL } from "@/lib/patch-types";
import { loadPatchNotes, loadPatchRelease } from "@/lib/riot/patch-notes";

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const release = await loadPatchRelease();
  const name = release ? `Parche ${release.version}` : "Parche actual";
  return {
    title: name,
    description: `${name} de League of Legends: cambios de campeones y objetos según las notas oficiales de Riot.`,
  };
}

function SourceLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center text-sm text-[var(--accent)] underline-offset-4 hover:underline"
    >
      Leer las notas oficiales de Riot
    </a>
  );
}

export default async function PatchPage() {
  const notes = await loadPatchNotes();
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 max-w-3xl">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text)] sm:text-2xl">
            {notes ? `Parche ${notes.version}` : "Parche actual"}
          </h1>
          {notes ? (
            <>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {notes.title}
                {notes.publishedAt &&
                  ` · ${new Date(notes.publishedAt).toLocaleDateString("es-MX", {
                    dateStyle: "long",
                    timeZone: "America/Mexico_City",
                  })}`}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
                Textos y números de Riot. Las etiquetas Buff, Nerf y Ajuste las
                calcula lolesvida al comparar los valores de antes y después:
                Riot no las publica.
              </p>
              <SourceLink href={notes.url} />
            </>
          ) : (
            <div
              role="status"
              className="mt-4 rounded-md border border-[var(--warn)]/40 bg-[var(--warn)]/5 px-4 py-4"
            >
              <p className="font-semibold text-[var(--text)]">
                Notas no disponibles por ahora
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                No se pudieron leer las notas del sitio de Riot. Puedes
                consultarlas directamente ahí.
              </p>
              <SourceLink href={PATCH_NOTES_URL} />
            </div>
          )}
        </div>
        {notes && <PatchNotesView notes={notes} />}
      </main>
    </div>
  );
}
