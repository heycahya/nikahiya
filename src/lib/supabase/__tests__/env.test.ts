import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getSupabaseServiceRoleKey,
  isSupabaseConfigured,
  parseSupabasePublicEnv,
} from "../env";

describe("supabase env guards", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("validates public Supabase URL and anon key", () => {
    expect(
      parseSupabasePublicEnv({
        url: "https://example.supabase.co/",
        anonKey: "anon-key-placeholder",
      }),
    ).toEqual({
      url: "https://example.supabase.co",
      anonKey: "anon-key-placeholder",
    });

    expect(() =>
      parseSupabasePublicEnv({ url: "", anonKey: "abc" }),
    ).toThrow();
    expect(() =>
      parseSupabasePublicEnv({ url: "not-a-url", anonKey: "abc" }),
    ).toThrow();
    expect(() =>
      parseSupabasePublicEnv({ url: "ftp://example.com", anonKey: "abc" }),
    ).toThrow();
    expect(() =>
      parseSupabasePublicEnv({ url: "https://example.supabase.co", anonKey: "" }),
    ).toThrow();
  });

  it("reports configuration status cleanly without throwing", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(isSupabaseConfigured()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    expect(isSupabaseConfigured()).toBe(true);
  });

  it("blocks reading service role key in browser-like window context", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "server-secret-value");
    expect(() => getSupabaseServiceRoleKey()).toThrow();
  });
});
