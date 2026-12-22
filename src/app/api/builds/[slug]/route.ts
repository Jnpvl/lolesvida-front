import { NextRequest } from "next/server";
import { loadBuildsPayload } from "@/lib/riot/builds";
import { errorResponse, jsonWithCache } from "@/lib/riot/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Props = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Props) {
  const { slug } = await params;
  const region = request.nextUrl.searchParams.get("region");
  try {
    const data = await loadBuildsPayload(decodeURIComponent(slug), region);
    return jsonWithCache(data, { revalidate: data.usingMockData ? 30 : 300 });
  } catch (err) {
    return errorResponse(err);
  }
}
