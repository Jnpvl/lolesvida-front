import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="text-sm text-[var(--accent)] underline-offset-4 hover:underline"
      >
        ← Volver
      </Link>
      <h1 className="mt-6 text-3xl font-semibold text-[var(--text)]">
        Terms of Service
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Last updated: December 17, 2026
      </p>
      <div className="mt-8 space-y-4 leading-relaxed text-[var(--muted)]">
        <p>
          RiftLedger / lolesvida (&quot;the Service&quot;) provides post-game
          analysis of League of Legends match history using Riot Games APIs. By
          using the Service you agree to these terms.
        </p>
        <p>
          The Service is unofficial and not affiliated with Riot Games. You must
          comply with Riot&apos;s developer policies. The Service analyzes
          completed matches only and does not provide live-game assistance,
          alternative MMR/ELO calculators, or Arena augment/item winrate
          tooling.
        </p>
        <p>
          The Service is provided &quot;as is&quot; without warranties. These
          base terms support a Riot Production API key request and may be
          expanded later.
        </p>
      </div>
    </main>
  );
}
