import {
  ingestBase,
  ingestHeaders,
  jsonError,
  upstreamResponse,
  verifyTurnstile,
  type PagesContext,
} from "./_shared";

export async function onRequestPost(context: PagesContext) {
  let body: { url?: unknown; ref?: unknown; turnstileToken?: unknown };
  try {
    body = await context.request.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  if (!(await verifyTurnstile(typeof body.turnstileToken === "string" ? body.turnstileToken : "", context.env.TURNSTILE_SECRET_KEY))) {
    return jsonError("Human verification required", 403);
  }

  const base = ingestBase(context.env);
  if (!base) {
    return jsonError("Compile service is not configured (INGEST_URL / INGEST_SECRET missing).", 503);
  }
  if (typeof body.url !== "string" || !body.url.trim()) {
    return jsonError("Missing repo url", 400);
  }

  try {
    const upstream = await fetch(`${base}/api/repo-to-png`, {
      method: "POST",
      headers: { ...ingestHeaders(context.env), "Content-Type": "application/json" },
      body: JSON.stringify({
        url: body.url.trim(),
        ...(typeof body.ref === "string" && body.ref.trim() ? { ref: body.ref.trim() } : {}),
      }),
    });
    return upstreamResponse(upstream);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unknown error", 502);
  }
}
