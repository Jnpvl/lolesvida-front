const PRODUCTION_ORIGIN = "https://lolesvida-front.vercel.app";

/**
 * Canonical public origin for metadata, robots, sitemap and shared links.
 * `NEXT_PUBLIC_SITE_URL`, then Vercel's production host, then the live app.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;

  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.replace(
    /\/$/,
    "",
  );
  if (vercelHost) return `https://${vercelHost}`;

  return PRODUCTION_ORIGIN;
}
