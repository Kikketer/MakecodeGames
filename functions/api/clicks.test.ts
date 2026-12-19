import { afterEach, describe, expect, it, vi } from "vitest";
import type { PagesContext, PagesEnv } from "./_shared";

const gameId = "123e4567-e89b-42d3-a456-426614174000";

function context(env: PagesEnv = {}, ip = "203.0.113.10"): PagesContext {
  return {
    request: new Request("https://makecode.games/api/clicks", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-connecting-ip": ip,
      },
      body: JSON.stringify({ gameId }),
    }),
    env: {
      SUPABASE_URL: "https://example.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "sb_secret_test",
      ...env,
    },
  };
}

function rpcJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function loadHandler() {
  vi.resetModules();
  return import("./clicks");
}

describe("POST /api/clicks", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects malformed game IDs before touching Supabase", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const { onRequestPost } = await loadHandler();
    const badContext = context();
    badContext.request = new Request("https://makecode.games/api/clicks", {
      method: "POST",
      body: JSON.stringify({ gameId: "not-a-game" }),
    });

    const response = await onRequestPost(badContext);
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("writes through the guarded Supabase RPC", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(rpcJson({ accepted: true, disabled: false })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { onRequestPost } = await loadHandler();

    const response = await onRequestPost(context());
    expect(response.status).toBe(204);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://example.supabase.co/rest/v1/rpc/record_game_click_guarded");
    expect(JSON.parse(String(init.body))).toEqual({
      p_game_id: gameId,
      p_window_seconds: 600,
      p_max_clicks: 200,
      p_disable_seconds: 21600,
    });
    const headers = new Headers(init.headers);
    expect(headers.get("apikey")).toBe("sb_secret_test");
    expect(headers.get("authorization")).toBeNull();
  });

  it("rate limits repeated requests from the same client IP at the edge", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(rpcJson({ accepted: true, disabled: false })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { onRequestPost } = await loadHandler();
    const env = { CLICK_IP_LIMIT: "2" };

    expect((await onRequestPost(context(env))).status).toBe(204);
    expect((await onRequestPost(context(env))).status).toBe(204);
    const limited = await onRequestPost(context(env));

    expect(limited.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((await limited.json()).retryAfter).toBeGreaterThan(0);
  });

  it("caches the database shutdown decision in the isolate", async () => {
    const fetchMock = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        rpcJson({ accepted: false, disabled: true, retry_after: 3600, reason: "click_rate_limit_exceeded" }),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { onRequestPost } = await loadHandler();

    const first = await onRequestPost(context());
    const second = await onRequestPost(context());

    expect(first.status).toBe(503);
    expect(second.status).toBe(503);
    expect((await first.json()).retryAfter).toBe(3600);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
