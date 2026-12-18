import { NextResponse } from "next/server";

/**
 * Riot Developer Portal domain verification.
 * Set RIOT_TXT_TOKEN (or NEXT_PUBLIC_RIOT_TXT_TOKEN) to the portal value.
 * Returns 404 when unset so local/dev deploys do not publish a placeholder.
 */
export async function GET() {
  const token =
    process.env.RIOT_TXT_TOKEN?.trim() ||
    process.env.NEXT_PUBLIC_RIOT_TXT_TOKEN?.trim();

  if (!token) {
    return new NextResponse("Riot verification token is not configured.\n", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  return new NextResponse(`${token}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
