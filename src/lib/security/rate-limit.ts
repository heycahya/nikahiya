import "server-only";
import { NextResponse } from "next/server";

export interface RateLimitRule {
  readonly scope: string;
  readonly limit: number;
  readonly windowMs: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  readonly resetAtMs: number;
  readonly retryAfterSeconds: number;
}

export const PUBLIC_RATE_LIMITS = {
  createOrder: {
    scope: "orders:create",
    limit: 5,
    windowMs: 15 * 60 * 1000,
  },
  validatePromo: {
    scope: "promo:validate",
    limit: 12,
    windowMs: 60 * 1000,
  },
  paymentProof: {
    scope: "orders:payment-proof",
    limit: 6,
    windowMs: 10 * 60 * 1000,
  },
  testimonial: {
    scope: "orders:testimonial",
    limit: 5,
    windowMs: 10 * 60 * 1000,
  },
  orderDetails: {
    scope: "orders:details",
    limit: 10,
    windowMs: 10 * 60 * 1000,
  },
} as const satisfies Record<string, RateLimitRule>;

const MAX_BUCKETS = 5_000;
const MAX_IP_LENGTH = 64;
const buckets = new Map<string, number[]>();

function normalizeIp(raw: string | null): string {
  if (!raw) return "";
  const first = raw.split(",")[0]?.trim() ?? "";
  if (!first) return "";
  return first.slice(0, MAX_IP_LENGTH).replace(/[^0-9a-fA-F:._-]/g, "");
}

export function getClientIp(request: Request): string {
  const vercelIp = normalizeIp(request.headers.get("x-vercel-forwarded-for"));
  if (vercelIp) return vercelIp;

  const forwarded = normalizeIp(request.headers.get("x-forwarded-for"));
  if (forwarded) return forwarded;

  const realIp = normalizeIp(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  return "unknown";
}

function pruneBuckets(nowMs: number, windowMs: number): void {
  const cutoff = nowMs - windowMs;
  for (const [key, timestamps] of buckets) {
    const active = timestamps.filter((t) => t > cutoff);
    if (active.length === 0) {
      buckets.delete(key);
    } else if (active.length !== timestamps.length) {
      buckets.set(key, active);
    }
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  request: Request,
  rule: RateLimitRule,
  nowMs: number = Date.now(),
): RateLimitResult {
  const ip = getClientIp(request);
  const key = `${rule.scope}:${ip}`;
  const cutoff = nowMs - rule.windowMs;

  if (buckets.size >= MAX_BUCKETS && !buckets.has(key)) {
    pruneBuckets(nowMs, rule.windowMs);
  }

  const existing = buckets.get(key) ?? [];
  const active = existing.filter((t) => t > cutoff);

  if (active.length >= rule.limit) {
    const oldest = active[0] ?? nowMs;
    const resetAtMs = oldest + rule.windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - nowMs) / 1000));
    buckets.set(key, active);
    return {
      allowed: false,
      limit: rule.limit,
      remaining: 0,
      resetAtMs,
      retryAfterSeconds,
    };
  }

  active.push(nowMs);
  buckets.set(key, active);

  const oldest = active[0] ?? nowMs;
  return {
    allowed: true,
    limit: rule.limit,
    remaining: Math.max(0, rule.limit - active.length),
    resetAtMs: oldest + rule.windowMs,
    retryAfterSeconds: 0,
  };
}

export function createRateLimitResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: "Terlalu banyak permintaan. Coba lagi beberapa saat.",
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(Math.ceil(result.resetAtMs / 1000)),
      },
    },
  );
}

export function enforceRateLimit(
  request: Request,
  rule: RateLimitRule,
): NextResponse | null {
  const result = checkRateLimit(request, rule);
  return result.allowed ? null : createRateLimitResponse(result);
}

export function resetRateLimitStore(): void {
  buckets.clear();
}
