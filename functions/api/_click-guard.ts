import type { PagesEnv } from "./_shared";

export type ClickGuardConfig = {
  ipLimit: number;
  globalLimit: number;
  windowSeconds: number;
  shutdownSeconds: number;
};

const DEFAULT_IP_LIMIT = 20;
const DEFAULT_GLOBAL_LIMIT = 200;
const DEFAULT_WINDOW_SECONDS = 10 * 60;
const DEFAULT_SHUTDOWN_SECONDS = 6 * 60 * 60;

export function positiveInteger(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function clickGuardConfig(env: PagesEnv): ClickGuardConfig {
  return {
    ipLimit: positiveInteger(env.CLICK_IP_LIMIT, DEFAULT_IP_LIMIT),
    globalLimit: positiveInteger(env.CLICK_GLOBAL_LIMIT, DEFAULT_GLOBAL_LIMIT),
    windowSeconds: positiveInteger(env.CLICK_WINDOW_SECONDS, DEFAULT_WINDOW_SECONDS),
    shutdownSeconds: positiveInteger(env.CLICK_SHUTDOWN_SECONDS, DEFAULT_SHUTDOWN_SECONDS),
  };
}

export function clickClientKey(request: Request): string {
  const cloudflareIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}

type Bucket = {
  windowStart: number;
  count: number;
};

export class FixedWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxBuckets = 5000,
  ) {}

  consume(key: string, now = Date.now()): { allowed: boolean; retryAfterMs: number } {
    this.prune(now);
    const existing = this.buckets.get(key);
    if (!existing || existing.windowStart + this.windowMs <= now) {
      this.buckets.set(key, { windowStart: now, count: 1 });
      return { allowed: true, retryAfterMs: 0 };
    }

    const retryAfterMs = Math.max(1, existing.windowStart + this.windowMs - now);
    if (existing.count >= this.limit) {
      return { allowed: false, retryAfterMs };
    }

    existing.count += 1;
    return { allowed: true, retryAfterMs: 0 };
  }

  private prune(now: number) {
    if (this.buckets.size < this.maxBuckets) return;
    for (const [key, bucket] of this.buckets) {
      if (bucket.windowStart + this.windowMs <= now) this.buckets.delete(key);
    }
    while (this.buckets.size >= this.maxBuckets) {
      const oldest = this.buckets.keys().next();
      if (oldest.done) break;
      this.buckets.delete(oldest.value);
    }
  }
}

export type GuardedClickResult = {
  accepted?: boolean;
  disabled?: boolean;
  retry_after?: number;
  reason?: string;
};
