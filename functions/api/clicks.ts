import {
  clickClientKey,
  clickGuardConfig,
  FixedWindowRateLimiter,
  type GuardedClickResult,
} from "./_click-guard";
import { jsonError, type PagesContext } from "./_shared";

const ipLimiters = new Map<string, FixedWindowRateLimiter>();
let shutdownUntilMs = 0;

function limiterFor(ipLimit: number, windowSeconds: number): FixedWindowRateLimiter {
  const key = `${ipLimit}:${windowSeconds}`;
  let limiter = ipLimiters.get(key);
  if (!limiter) {
    limiter = new FixedWindowRateLimiter(ipLimit, windowSeconds * 1000);
    ipLimiters.set(key, limiter);
  }
  return limiter;
}

function secondsFrom(ms: number): number {
  return Math.max(1, Math.ceil(ms / 1000));
}

function disabledResponse(retryAfter: number): Response {
  const response = jsonError("Click tracking is temporarily disabled", 503, { retryAfter });
  response.headers.set("retry-after", String(retryAfter));
  return response;
}

export async function onRequestPost(context: PagesContext) {
  let body: { gameId?: unknown };
  try {
    body = await context.request.json();
  } catch {
    return jsonError("Invalid JSON body", 400);
  }

  const gameId = typeof body.gameId === "string" ? body.gameId.trim() : "";
  if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(gameId)) {
    return jsonError("Invalid gameId", 400);
  }

  const base = context.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = context.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !serviceKey) {
    return jsonError("Click service is not configured", 503);
  }

  const config = clickGuardConfig(context.env);
  const now = Date.now();
  if (shutdownUntilMs > now) {
    return disabledResponse(secondsFrom(shutdownUntilMs - now));
  }

  const ipLimit = limiterFor(config.ipLimit, config.windowSeconds).consume(clickClientKey(context.request), now);
  if (!ipLimit.allowed) {
    const retryAfter = secondsFrom(ipLimit.retryAfterMs);
    const response = jsonError("Too many click events from this network", 429, { retryAfter });
    response.headers.set("retry-after", String(retryAfter));
    return response;
  }

  try {
    const headers: Record<string, string> = {
      apikey: serviceKey,
      "Content-Type": "application/json",
    };
    // Supabase's sb_* secret keys are not JWTs and must only be sent in apikey.
    if (!serviceKey.startsWith("sb_")) headers.Authorization = `Bearer ${serviceKey}`;

    const response = await fetch(`${base}/rest/v1/rpc/record_game_click_guarded`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_game_id: gameId,
        p_window_seconds: config.windowSeconds,
        p_max_clicks: config.globalLimit,
        p_disable_seconds: config.shutdownSeconds,
      }),
    });
    if (!response.ok) {
      return jsonError(`Click write failed with ${response.status}`, 502);
    }

    const result = (await response.json()) as GuardedClickResult;
    if (result.accepted) {
      return new Response(null, { status: 204 });
    }
    if (result.disabled) {
      const retryAfter =
        typeof result.retry_after === "number" && result.retry_after > 0
          ? Math.ceil(result.retry_after)
          : config.shutdownSeconds;
      shutdownUntilMs = Date.now() + retryAfter * 1000;
      return disabledResponse(retryAfter);
    }
    if (result.reason === "invalid_game") {
      return jsonError("Invalid gameId", 400);
    }

    return jsonError("Click write was rejected", 502);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unknown error", 502);
  }
}
