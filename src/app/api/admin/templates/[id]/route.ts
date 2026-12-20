import { NextResponse } from "next/server";
import { adminTemplatePatchSchema } from "@/lib/domain/admin-validation";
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

  const parsed = adminTemplatePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data produk tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const d = parsed.data;
  const updates: Record<string, unknown> = {};
  if (d.nama !== undefined) updates.nama = d.nama;
  if (d.slug !== undefined) updates.slug = d.slug;
  if (d.kategori !== undefined) updates.kategori = d.kategori;
  if (d.deskripsi !== undefined) updates.deskripsi = d.deskripsi;
  if (d.gambarPreview !== undefined) updates.gambar_preview = d.gambarPreview;
  if (d.linkDemo !== undefined) updates.link_demo = d.linkDemo;
  if (d.fitur !== undefined) updates.fitur = d.fitur;
  if (d.badge !== undefined) updates.badge = d.badge;
  if (d.statusAktif !== undefined) updates.status_aktif = d.statusAktif;
  if (d.urutanTampil !== undefined) updates.urutan_tampil = d.urutanTampil;

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("templates")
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
