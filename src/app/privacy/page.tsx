import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Qué datos usa lolesvida, dónde se guardan y cómo borrarlos.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="inline-flex min-h-10 items-center text-sm text-[var(--accent)] underline-offset-4 hover:underline"
      >
        ← Volver
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-[var(--text)]">
        Política de privacidad
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Última actualización: 27 de diciembre de 2026
      </p>
      <div className="mt-8 space-y-4 leading-relaxed text-[var(--muted)]">
        <p>
          Cuando buscas un perfil, lolesvida consulta en las API de Riot Games su
          Riot ID, identificador de cuenta (PUUID), región, rango, maestrías,
          retos y partidas para calcular las estadísticas que ves.
        </p>
        <p>
          No hay cuentas de usuario ni una base de datos propia. El servidor
          guarda las respuestas de Riot en una memoria caché temporal para no
          repetir peticiones. La llave de la API de Riot se queda en el servidor
          y nunca llega a tu navegador.
        </p>
        <p>
          Tu navegador guarda en su almacenamiento local (localStorage) las
          búsquedas recientes, los favoritos, el tema claro u oscuro y los retos
          que creas. Esa información no se envía al servidor. Puedes borrarla
          limpiando los datos del sitio en tu navegador.
        </p>
        <p>
          Las imágenes de campeones, objetos y rangos se cargan desde Data Dragon
          (Riot Games) y CommunityDragon, que reciben tu dirección IP como en
          cualquier visita web. El sitio está alojado en Vercel, que puede
          registrar datos técnicos de las peticiones.
        </p>
      </div>
    </main>
  );
}
