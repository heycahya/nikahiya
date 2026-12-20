import { NextResponse } from "next/server";
import { adminVerifyPaymentSchema } from "@/lib/domain/admin-validation";
import { requireAdminApi } from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(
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
      { ok: false, error: "Payload verifikasi tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = adminVerifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Status verifikasi tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.rpc("verify_order_payment", {
    p_payment_id: id,
    p_status_verifikasi: parsed.data.statusVerifikasi,
    p_catatan_admin: parsed.data.catatanAdmin,
  });

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 409, headers: NO_STORE },
    );
  }

  const message =
    parsed.data.statusVerifikasi === "terverifikasi"
      ? "Pembayaran berhasil diverifikasi (Lunas / Terverifikasi)."
      : "Bukti bayar ditolak. Pelanggan diminta upload ulang, atau hubungi admin via WhatsApp.";

  return NextResponse.json({ ok: true, data: { message } }, { headers: NO_STORE });
}
