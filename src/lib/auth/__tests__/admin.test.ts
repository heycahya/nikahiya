import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRedirect = vi.fn((target: string) => {
  throw new Error(`NEXT_REDIRECT:${target}`);
});
const mockGetUser = vi.fn();
const mockMaybeSingle = vi.fn();
const mockIsSupabaseConfigured = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (target: string) => mockRedirect(target),
}));
vi.mock("@/lib/supabase/env", () => ({
  isSupabaseConfigured: () => mockIsSupabaseConfigured(),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: () => mockGetUser() },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => mockMaybeSingle(),
        }),
      }),
    }),
  }),
}));

import {
  ADMIN_LOGIN_PATH,
  getAuthenticatedAdmin,
  requireAdminUser,
} from "../admin";

describe("single-admin auth guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
  });

  it("returns null and redirects when Supabase is not configured or user is signed out", async () => {
    mockIsSupabaseConfigured.mockReturnValue(false);
    expect(await getAuthenticatedAdmin()).toBeNull();

    mockIsSupabaseConfigured.mockReturnValue(true);
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(requireAdminUser()).rejects.toThrow(
      `NEXT_REDIRECT:${ADMIN_LOGIN_PATH}`,
    );
  });

  it("rejects authenticated users not listed in admin_users", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-random" } },
      error: null,
    });
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });

    expect(await getAuthenticatedAdmin()).toBeNull();
  });

  it("returns admin identity when user exists in admin_users", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "admin-1" } },
      error: null,
    });
    mockMaybeSingle.mockResolvedValue({
      data: { user_id: "admin-1", email: "admin@nikahiya.id" },
      error: null,
    });

    expect(await requireAdminUser()).toEqual({
      userId: "admin-1",
      email: "admin@nikahiya.id",
    });
  });
});
