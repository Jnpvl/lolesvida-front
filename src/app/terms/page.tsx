import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Términos de servicio",
  description: "Condiciones de uso de lolesvida.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex min-h-10 items-center text-sm text-[var(--accent)] underline-offset-4 hover:underline"
      >
        ← Volver
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-[var(--text)]">
        Términos de servicio
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Última actualización: 27 de diciembre de 2026
      </p>
      <div className="mt-8 space-y-4 leading-relaxed text-[var(--muted)]">
        <p>
          lolesvida («el Servicio») analiza el historial de partidas de League of
          Legends con las API de Riot Games. Al usar el Servicio aceptas estos
          términos.
        </p>
        <p>
          El Servicio no es oficial ni está afiliado a Riot Games. Analiza
          partidas terminadas y, si el jugador está en una, muestra los
          participantes, campeones, hechizos y rangos que publica Riot. No da
          indicaciones durante la partida, no calcula un MMR o ELO alternativo y
          no ofrece winrates de aumentos ni objetos de Arena.
        </p>
        <p>
          Las estadísticas dependen de lo que entregan Riot y Data Dragon. Pueden
          estar incompletas, llegar con retraso o no estar disponibles.
        </p>
        <p>
          El Servicio se ofrece «tal cual», sin garantías. Estos términos pueden
          cambiar; la fecha de arriba indica la última versión.
        </p>
      </div>
    </main>
  );
}
