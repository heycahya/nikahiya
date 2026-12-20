import { NextResponse } from "next/server";
import { adminPromoPatchSchema } from "@/lib/domain/admin-validation";
import { requireAdminApi } from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminPromoPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data promo tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const d = parsed.data;
  const updates: Record<string, unknown> = {};
  if (d.namaCampaign !== undefined) updates.nama_campaign = d.namaCampaign;
  if (d.kode !== undefined) updates.kode = d.kode;
  if (d.deskripsi !== undefined) updates.deskripsi = d.deskripsi;
  if (d.jenisPotongan !== undefined) updates.jenis_potongan = d.jenisPotongan;
  if (d.nilaiPotongan !== undefined) updates.nilai_potongan = d.nilaiPotongan;
  if (d.kuota !== undefined) updates.kuota = d.kuota;
  if (d.berlakuDari !== undefined) {
    updates.berlaku_dari = new Date(d.berlakuDari).toISOString();
  }
  if (d.berlakuSampai !== undefined) {
    updates.berlaku_sampai = new Date(d.berlakuSampai).toISOString();
  }
  if (d.statusAktif !== undefined) updates.status_aktif = d.statusAktif;

  const adminClient = createAdminClient();
  if (d.setAsStorefrontActive === true) {
    if (d.statusAktif === false) {
      return NextResponse.json(
        { ok: false, error: "Campaign nonaktif tidak dapat dipasang di katalog." },
        { status: 409, headers: NO_STORE },
      );
    }
    const { data: existingPromo, error: promoLookupError } = await adminClient
      .from("promo_codes")
      .select("id, status_aktif")
      .eq("id", id)
      .maybeSingle();

    if (promoLookupError || !existingPromo) {
      return NextResponse.json(
        { ok: false, error: "Campaign tidak ditemukan." },
        { status: 404, headers: NO_STORE },
      );
    }
    const isEffectivelyActive =
      d.statusAktif === true || (existingPromo as { status_aktif: boolean }).status_aktif;
    if (!isEffectivelyActive) {
      return NextResponse.json(
        {
          ok: false,
          error: "Aktifkan campaign terlebih dahulu sebelum memasangnya di katalog.",
        },
        { status: 409, headers: NO_STORE },
      );
    }
  }

  if (Object.keys(updates).length > 0) {
    const { error } = await adminClient
      .from("promo_codes")
      .update(updates)
      .eq("id", id);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 409, headers: NO_STORE },
      );
    }
  }

  if (d.setAsStorefrontActive === true && d.statusAktif !== false) {
    await adminClient
      .from("site_settings")
      .upsert({ kunci: "campaign_aktif_id", nilai: id });
  } else if (d.setAsStorefrontActive === false || d.statusAktif === false) {
    const { data: activeRow } = await adminClient
      .from("site_settings")
      .select("nilai")
      .eq("kunci", "campaign_aktif_id")
      .maybeSingle();
    if ((activeRow as { nilai: unknown } | null)?.nilai === id) {
      await adminClient
        .from("site_settings")
        .upsert({ kunci: "campaign_aktif_id", nilai: null });
    }
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const adminClient = createAdminClient();
  const { count } = await adminClient
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("promo_code_id", id);

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { ok: false, error: "Campaign sudah dipakai order. Nonaktifkan saja." },
      { status: 409, headers: NO_STORE },
    );
  }

  const { data: activeRow } = await adminClient
    .from("site_settings")
    .select("nilai")
    .eq("kunci", "campaign_aktif_id")
    .maybeSingle();
  if ((activeRow as { nilai: unknown } | null)?.nilai === id) {
    await adminClient
      .from("site_settings")
      .upsert({ kunci: "campaign_aktif_id", nilai: null });
  }

  const { error } = await adminClient.from("promo_codes").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
