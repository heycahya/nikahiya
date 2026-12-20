import "server-only";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_HOME_PATH = "/admin";

export interface AuthenticatedAdmin {
  readonly userId: string;
  readonly email: string;
}

export async function findRegisteredAdmin(
  userId: string,
): Promise<AuthenticatedAdmin | null> {
  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("admin_users")
    .select("user_id, email")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Gagal memeriksa admin_users", { message: error.message });
    return null;
  }
  if (!data) {
    return null;
  }
  const row = data as { user_id: string; email: string };
  return { userId: row.user_id, email: row.email };
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return findRegisteredAdmin(data.user.id);
}

export async function requireAdminUser(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect(ADMIN_LOGIN_PATH);
  }
  return admin;
}
