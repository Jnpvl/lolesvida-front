import { AppHeader } from "@/components/AppHeader";
import { DashboardSearch } from "@/components/DashboardSearch";

export default function Home() {
  return (
    <div className="min-h-[70vh]">
      <AppHeader quickSearch={false} />
      <main className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
          Busca un invocador
        </h1>
        <p className="mx-auto mt-2 max-w-md text-center text-sm text-[var(--muted)]">
          Escribe su Riot ID y elige la región para ver su pool real, sesiones y
          retos con datos de Riot.
        </p>
        <div className="mt-8">
          <DashboardSearch />
        </div>
      </main>
    </div>
  );
}
