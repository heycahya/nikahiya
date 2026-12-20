import { NextResponse } from "next/server";
import { adminTestimonialPatchSchema } from "@/lib/domain/admin-validation";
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

  const parsed = adminTestimonialPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Admin tidak dapat mengubah isi rating atau ulasan testimoni.",
      },
      { status: 400, headers: NO_STORE },
    );
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.statusModerasi !== undefined) {
    updates.status_moderasi = parsed.data.statusModerasi;
  }
  if (parsed.data.urutanTampil !== undefined) {
    updates.urutan_tampil = parsed.data.urutanTampil;
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { ok: false, error: "Tidak ada perubahan yang dikirim" },
      { status: 400, headers: NO_STORE },
    );
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("testimonials")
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
    .from("testimonials")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 500, headers: NO_STORE },
    );
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
