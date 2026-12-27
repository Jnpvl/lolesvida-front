import { NextRequest } from "next/server";
import { errorResponse, jsonWithCache, requirePlatform } from "@/lib/riot/http";
import { loadMetaPayload } from "@/lib/riot/meta";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const platform = requirePlatform(
      request.nextUrl.searchParams.get("region") ?? "kr",
    );
    const data = await loadMetaPayload(platform);
    return jsonWithCache(data, {
      revalidate: data.sample.partial ? 0 : 1_800,
      swr: 3_600,
    });
  } catch (err) {
    return errorResponse(err);
  }
}
