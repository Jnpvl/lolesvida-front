import Link from "next/link";
import { AdSlot } from "./AdSlot";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-sm text-[var(--muted)] sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <AdSlot slotId="footer-banner" label="Anuncio pie de página" />

        <div className="flex flex-wrap gap-x-5">
          <Link
            href="/terms"
            className="inline-flex min-h-10 items-center underline-offset-4 hover:text-[var(--text)] hover:underline"
          >
            Términos de servicio
          </Link>
          <Link
            href="/privacy"
            className="inline-flex min-h-10 items-center underline-offset-4 hover:text-[var(--text)] hover:underline"
          >
            Política de privacidad
          </Link>
          <a
            href="https://www.riotgames.com/en/legal"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center underline-offset-4 hover:text-[var(--text)] hover:underline"
          >
            Riot Legal Jibber Jabber
          </a>
        </div>
        <p className="max-w-4xl text-xs leading-relaxed text-[var(--muted)]">
          lolesvida no está respaldado por Riot Games y no refleja los puntos de
          vista ni las opiniones de Riot Games ni de nadie oficialmente
          involucrado en la producción o gestión de las propiedades de Riot
          Games. Riot Games y todas las propiedades asociadas son marcas
          comerciales o marcas registradas de Riot Games, Inc.
        </p>
      </div>
    </footer>
  );
}
