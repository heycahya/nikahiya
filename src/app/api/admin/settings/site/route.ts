import { NextResponse } from "next/server";
import { adminSiteSettingsSchema } from "@/lib/domain/admin-validation";
import {
  getAdminSiteSettings,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminSiteSettings();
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
      { ok: false, error: "Payload pengaturan tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminSiteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.from("site_settings").upsert([
    { kunci: "nomor_whatsapp_order", nilai: parsed.data.nomorWhatsAppOrder },
    { kunci: "qris_image_url", nilai: parsed.data.qrisImageUrl },
    { kunci: "petunjuk_pembayaran", nilai: parsed.data.petunjukPembayaran },
    { kunci: "kontak_footer", nilai: parsed.data.kontakFooter },
  ]);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
