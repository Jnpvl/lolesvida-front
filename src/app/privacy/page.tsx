import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="text-sm text-[var(--accent)] underline-offset-4 hover:underline"
      >
        ← Volver
      </Link>
      <h1 className="mt-6 text-3xl font-semibold text-[var(--text)]">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Last updated: December 17, 2026
      </p>
      <div className="mt-8 space-y-4 leading-relaxed text-[var(--muted)]">
        <p>
          lolesvida processes League of Legends account identifiers (Riot ID,
          PUUID, region) and match/challenge data from Riot Games APIs to
          generate personal performance insights.
        </p>
        <p>
          Local deployments store sync metadata and caches in the backend
          database. Riot API keys stay on the server and are never exposed to
          the browser. Recent searches may be stored in your browser&apos;s
          localStorage.
        </p>
        <p>
          This base privacy policy supports a Riot Production API key request.
        </p>
      </div>
    </main>
  );
}
