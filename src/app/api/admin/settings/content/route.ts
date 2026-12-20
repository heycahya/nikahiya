import { NextResponse } from "next/server";
import { adminContentSettingsSchema } from "@/lib/domain/admin-validation";
import {
  getAdminContentSettings,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminContentSettings();
  return NextResponse.json({ ok: true, data }, { headers: NO_STORE });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload konten tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminContentSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data konten tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.from("site_settings").upsert([
    { kunci: "harga_normal", nilai: parsed.data.hargaNormal },
    { kunci: "teks_landing", nilai: parsed.data.teksLanding },
    { kunci: "teks_faq", nilai: parsed.data.teksFaq },
  ]);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
