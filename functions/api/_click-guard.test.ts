import { describe, expect, it } from "vitest";
import { clickClientKey, clickGuardConfig, FixedWindowRateLimiter, positiveInteger } from "./_click-guard";

describe("positiveInteger", () => {
  it("uses the fallback for missing, invalid, and non-positive values", () => {
    expect(positiveInteger(undefined, 10)).toBe(10);
    expect(positiveInteger("nope", 10)).toBe(10);
    expect(positiveInteger("0", 10)).toBe(10);
    expect(positiveInteger("-2", 10)).toBe(10);
  });

  it("parses positive integer overrides", () => {
    expect(positiveInteger("42", 10)).toBe(42);
  });
});

describe("clickGuardConfig", () => {
  it("uses conservative defaults", () => {
    expect(clickGuardConfig({})).toEqual({
      ipLimit: 20,
      globalLimit: 200,
      windowSeconds: 600,
      shutdownSeconds: 21600,
    });
  });

  it("accepts runtime overrides", () => {
    expect(
      clickGuardConfig({
        CLICK_IP_LIMIT: "5",
        CLICK_GLOBAL_LIMIT: "100",
        CLICK_WINDOW_SECONDS: "60",
        CLICK_SHUTDOWN_SECONDS: "900",
      }),
    ).toEqual({
      ipLimit: 5,
      globalLimit: 100,
      windowSeconds: 60,
      shutdownSeconds: 900,
    });
  });
});

describe("clickClientKey", () => {
  it("prefers the Cloudflare client IP", () => {
    const request = new Request("https://makecode.games/api/clicks", {
      headers: {
        "cf-connecting-ip": "203.0.113.10",
        "x-forwarded-for": "198.51.100.2",
      },
    });
    expect(clickClientKey(request)).toBe("203.0.113.10");
  });

  it("falls back to the first forwarded IP and then unknown", () => {
    expect(
      clickClientKey(
        new Request("https://makecode.games/api/clicks", {
          headers: { "x-forwarded-for": "198.51.100.2, 192.0.2.8" },
        }),
      ),
    ).toBe("198.51.100.2");
    expect(clickClientKey(new Request("https://makecode.games/api/clicks"))).toBe("unknown");
  });
});

describe("FixedWindowRateLimiter", () => {
  it("allows exactly the configured limit and rejects the next request", () => {
    const limiter = new FixedWindowRateLimiter(2, 1000);
    expect(limiter.consume("ip", 1000).allowed).toBe(true);
    expect(limiter.consume("ip", 1100).allowed).toBe(true);
    const rejected = limiter.consume("ip", 1200);
    expect(rejected.allowed).toBe(false);
    expect(rejected.retryAfterMs).toBe(800);
  });

  it("resets after the fixed window", () => {
    const limiter = new FixedWindowRateLimiter(1, 1000);
    expect(limiter.consume("ip", 1000).allowed).toBe(true);
    expect(limiter.consume("ip", 1500).allowed).toBe(false);
    expect(limiter.consume("ip", 2000).allowed).toBe(true);
  });

  it("tracks clients independently", () => {
    const limiter = new FixedWindowRateLimiter(1, 1000);
    expect(limiter.consume("one", 1000).allowed).toBe(true);
    expect(limiter.consume("two", 1000).allowed).toBe(true);
    expect(limiter.consume("one", 1001).allowed).toBe(false);
  });
});
