import { buildFeedResponse } from "@/lib/feed/fetch-feed";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "true";
  const body = await buildFeedResponse(forceRefresh);
  return Response.json(body);
}
