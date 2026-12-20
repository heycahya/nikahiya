import { NextResponse } from "next/server";
import { adminPromoSchema } from "@/lib/domain/admin-validation";
import {
  getAdminPromos,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminPromos();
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
      { ok: false, error: "Payload promo tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminPromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data promo tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const d = parsed.data;
  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("promo_codes")
    .insert({
      nama_campaign: d.namaCampaign,
      kode: d.kode ?? null,
      deskripsi: d.deskripsi,
      jenis_potongan: d.jenisPotongan,
      nilai_potongan: d.nilaiPotongan,
      kuota: d.kuota ?? null,
      berlaku_dari: new Date(d.berlakuDari).toISOString(),
      berlaku_sampai: new Date(d.berlakuSampai).toISOString(),
      status_aktif: d.statusAktif,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Gagal menyimpan campaign" },
      { status: 409, headers: NO_STORE },
    );
  }

  if (d.setAsStorefrontActive && d.statusAktif) {
    await adminClient
      .from("site_settings")
      .upsert({ kunci: "campaign_aktif_id", nilai: (data as { id: string }).id });
  }

  return NextResponse.json({ ok: true, data }, { status: 201, headers: NO_STORE });
}
