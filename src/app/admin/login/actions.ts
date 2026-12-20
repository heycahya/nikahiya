"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ADMIN_HOME_PATH,
  ADMIN_LOGIN_PATH,
  findRegisteredAdmin,
} from "@/lib/auth/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface LoginActionState {
  error: string | null;
}

const loginCredentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

const INVALID_CREDENTIALS_MESSAGE = "Email atau kata sandi salah.";

export async function signInAdmin(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Konfigurasi Supabase belum lengkap." };
  }

  const parsed = loginCredentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }

  const registeredAdmin = await findRegisteredAdmin(data.user.id);
  if (!registeredAdmin) {
    await supabase.auth.signOut();
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }

  redirect(ADMIN_HOME_PATH);
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(ADMIN_LOGIN_PATH);
}
