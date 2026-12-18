import { afterEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseApiKeyFetch } from "./supabase-api-key-fetch";

async function requestHeadersForKey(key: string): Promise<Headers> {
  const fetchMock = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response("[]", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
  vi.stubGlobal("fetch", fetchMock);

  const client = createClient("https://example.supabase.co", key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseApiKeyFetch(key) },
  });
  await client.from("game_scores").select("*").range(0, 0);

  const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
  return new Headers(init?.headers);
}

describe("createSupabaseApiKeyFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps new sb_secret keys out of Authorization while retaining apikey", async () => {
    const headers = await requestHeadersForKey("sb_secret_test");
    expect(headers.get("apikey")).toBe("sb_secret_test");
    expect(headers.get("authorization")).toBeNull();
  });

  it("keeps legacy JWT keys as the Authorization bearer fallback", async () => {
    const headers = await requestHeadersForKey("eyJlegacy");
    expect(headers.get("apikey")).toBe("eyJlegacy");
    expect(headers.get("authorization")).toBe("Bearer eyJlegacy");
  });
});
