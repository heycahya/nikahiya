import { NextResponse } from "next/server";
import { adminMediaPartnerCreateSchema } from "@/lib/domain/admin-validation";
import { requireAdminApi } from "@/lib/services/admin-dashboard";
import { getAdminMediaPartners } from "@/lib/services/media-partners";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminMediaPartners();
  return NextResponse.json({ ok: true, data }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload media partner tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminMediaPartnerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data media partner tidak valid",
      },
      { status: 400, headers: NO_STORE },
    );
  }

  const d = parsed.data;
  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("media_partners")
    .insert({
      nama: d.nama,
      logo_url: d.logoUrl,
      link_url: d.linkUrl,
      kategori: d.kategori,
      urutan_tampil: d.urutanTampil,
      status_aktif: d.statusAktif,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 409, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true, data }, { status: 201, headers: NO_STORE });
}
