import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--foam)]">
        Page not found
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        That route does not exist in RiftLedger.
      </p>
      <Link
        href="/"
        className="mt-6 text-[var(--accent)] underline-offset-4 hover:underline"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
