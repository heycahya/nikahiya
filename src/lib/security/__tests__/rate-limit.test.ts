import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  checkRateLimit,
  createRateLimitResponse,
  getClientIp,
  PUBLIC_RATE_LIMITS,
  resetRateLimitStore,
} from "../rate-limit";

function makeRequest(headers: Record<string, string> = {}): Request {
  return new Request("http://localhost:3000/api/orders", {
    method: "POST",
    headers,
  });
}

describe("rate-limit", () => {
  afterEach(() => {
    resetRateLimitStore();
  });

  it("extracts client IP prioritizing x-vercel-forwarded-for then x-forwarded-for then x-real-ip", () => {
    expect(
      getClientIp(
        makeRequest({
          "x-vercel-forwarded-for": "203.0.113.10, 10.0.0.1",
          "x-forwarded-for": "198.51.100.2",
        }),
      ),
    ).toBe("203.0.113.10");

    expect(
      getClientIp(makeRequest({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" })),
    ).toBe("198.51.100.7");

    expect(getClientIp(makeRequest({ "x-real-ip": "192.0.2.5" }))).toBe("192.0.2.5");
    expect(getClientIp(makeRequest())).toBe("unknown");
  });

  it("allows requests within limit and blocks once exceeded until window resets", () => {
    const req = makeRequest({ "x-forwarded-for": "198.51.100.11" });
    const rule = { scope: "test:order", limit: 3, windowMs: 60_000 };
    const start = 1_000_000;

    expect(checkRateLimit(req, rule, start).allowed).toBe(true);
    expect(checkRateLimit(req, rule, start + 1_000).allowed).toBe(true);
    const third = checkRateLimit(req, rule, start + 2_000);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const blocked = checkRateLimit(req, rule, start + 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(57);

    const afterWindow = checkRateLimit(req, rule, start + 60_001);
    expect(afterWindow.allowed).toBe(true);
  });

  it("isolates limits per IP and per scope", () => {
    const reqA = makeRequest({ "x-forwarded-for": "198.51.100.21" });
    const reqB = makeRequest({ "x-forwarded-for": "198.51.100.22" });

    for (let i = 0; i < PUBLIC_RATE_LIMITS.createOrder.limit; i += 1) {
      expect(checkRateLimit(reqA, PUBLIC_RATE_LIMITS.createOrder, 5_000).allowed).toBe(true);
    }
    expect(checkRateLimit(reqA, PUBLIC_RATE_LIMITS.createOrder, 5_000).allowed).toBe(false);
    expect(checkRateLimit(reqB, PUBLIC_RATE_LIMITS.createOrder, 5_000).allowed).toBe(true);
    expect(checkRateLimit(reqA, PUBLIC_RATE_LIMITS.validatePromo, 5_000).allowed).toBe(true);
  });

  it("returns 429 response with standard rate limit headers", async () => {
    const response = createRateLimitResponse({
      allowed: false,
      limit: 5,
      remaining: 0,
      resetAtMs: 1_060_000,
      retryAfterSeconds: 45,
    });
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("45");
    expect(response.headers.get("X-RateLimit-Limit")).toBe("5");
    expect(response.headers.get("X-RateLimit-Remaining")).toBe("0");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const json = (await response.json()) as { ok: boolean; error: string };
    expect(json.ok).toBe(false);
    expect(json.error).toContain("Terlalu banyak");
  });
});
