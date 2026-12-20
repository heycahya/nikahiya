export interface SupabasePublicEnvInput {
  readonly url: string | undefined;
  readonly anonKey: string | undefined;
}

export interface SupabasePublicEnv {
  readonly url: string;
  readonly anonKey: string;
}

export function readSupabasePublicEnv(): SupabasePublicEnvInput {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function parseSupabasePublicEnv(
  input: SupabasePublicEnvInput,
): SupabasePublicEnv {
  const url = input.url?.trim() ?? "";
  const anonKey = input.anonKey?.trim() ?? "";

  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diisi");
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL harus memakai http atau https");
  }
  if (!anonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi");
  }

  return { url: url.replace(/\/+$/, ""), anonKey };
}

export function getSupabasePublicEnv(): SupabasePublicEnv {
  return parseSupabasePublicEnv(readSupabasePublicEnv());
}

export function isSupabaseConfigured(): boolean {
  try {
    getSupabasePublicEnv();
    return true;
  } catch {
    return false;
  }
}

export function getSupabaseServiceRoleKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY hanya boleh dibaca di server");
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diisi");
  }
  return key;
}
