import { NextResponse } from "next/server";
import { adminMediaPartnerPatchSchema } from "@/lib/domain/admin-validation";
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

  const parsed = adminMediaPartnerPatchSchema.safeParse(body);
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
  const updates: Record<string, unknown> = {
    diubah_pada: new Date().toISOString(),
  };
  if (d.nama !== undefined) updates.nama = d.nama;
  if (d.logoUrl !== undefined) updates.logo_url = d.logoUrl;
  if (d.linkUrl !== undefined) updates.link_url = d.linkUrl;
  if (d.kategori !== undefined) updates.kategori = d.kategori;
  if (d.urutanTampil !== undefined) updates.urutan_tampil = d.urutanTampil;
  if (d.statusAktif !== undefined) updates.status_aktif = d.statusAktif;

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("media_partners")
    .update(updates)
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 409, headers: NO_STORE },
    );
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
  const { error } = await adminClient
    .from("media_partners")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 409, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
