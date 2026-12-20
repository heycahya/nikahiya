import { NextResponse } from "next/server";
import { adminTemplateCreateSchema } from "@/lib/domain/admin-validation";
import {
  getAdminTemplates,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminTemplates();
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
      { ok: false, error: "Payload produk tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminTemplateCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data produk tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const d = parsed.data;
  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("templates")
    .insert({
      nama: d.nama,
      slug: d.slug,
      kategori: d.kategori,
      deskripsi: d.deskripsi,
      gambar_preview: d.gambarPreview,
      link_demo: d.linkDemo,
      fitur: d.fitur,
      badge: d.badge ?? null,
      status_aktif: d.statusAktif,
      urutan_tampil: d.urutanTampil,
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
