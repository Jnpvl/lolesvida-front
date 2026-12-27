import { NextRequest } from "next/server";
import { loadBuildsPayload } from "@/lib/riot/builds";
import { errorResponse, jsonWithCache, requirePlatform } from "@/lib/riot/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Props = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Props) {
  const { slug } = await params;
  try {
    const platform = requirePlatform(
      request.nextUrl.searchParams.get("region") ?? "kr",
    );
    const data = await loadBuildsPayload(slug, platform);
    return jsonWithCache(data, {
      revalidate: data.sample.partial ? 0 : 1_800,
      swr: 3_600,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
