import { buildSingleBlockResponse } from "@/lib/feed/fetch-feed";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ sourceId: string }> },
) {
  const { sourceId } = await context.params;
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "true";
  const block = await buildSingleBlockResponse(sourceId, forceRefresh);
  if (!block) {
    return new Response(JSON.stringify({ error: "Unknown source" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }
  return Response.json(block);
}
