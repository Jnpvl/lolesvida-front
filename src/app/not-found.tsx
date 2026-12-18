import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--foam)]">
        Página no encontrada
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Esa ruta no existe en lolesvida.
      </p>
      <Link
        href="/"
        className="mt-6 text-[var(--accent)] underline-offset-4 hover:underline"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
