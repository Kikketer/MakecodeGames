import { jsonError, type PagesContext } from "./_shared";

export async function onRequestPost(context: PagesContext) {
  let body: { gameId?: unknown };
  try {
    body = await context.request.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const gameId = typeof body.gameId === "string" ? body.gameId.trim() : "";
  if (!/^[0-9a-fA-F-]{36}$/.test(gameId)) {
    return jsonError("Invalid gameId", 400);
  }

  const base = context.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !serviceKey) {
    return jsonError("Click service is not configured", 503);
  }

  try {
    const headers: Record<string, string> = {
      apikey: serviceKey,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    };
    // Supabase's sb_* secret keys are not JWTs and must only be sent in apikey.
    if (!serviceKey.startsWith("sb_")) headers.Authorization = `Bearer ${serviceKey}`;

    const response = await fetch(`${base}/rest/v1/game_clicks`, {
      method: "POST",
      headers,
      body: JSON.stringify({ game_id: gameId }),
    });
    if (!response.ok) {
      return jsonError(`Click write failed with ${response.status}`, 502);
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unknown error", 502);
  }
}
