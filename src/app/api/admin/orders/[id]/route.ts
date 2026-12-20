import { NextResponse } from "next/server";
import { adminOrderPatchSchema } from "@/lib/domain/admin-validation";
import {
  getAdminOrderLogs,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderRow } from "@/types/database";
import { canTransitionOrderStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const logs = await getAdminOrderLogs(id);
  return NextResponse.json({ ok: true, data: { logs } }, { headers: NO_STORE });
}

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

  const parsed = adminOrderPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const adminClient = createAdminClient();
  const { data: orderData, error: findError } = await adminClient
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (findError || !orderData) {
    return NextResponse.json(
      { ok: false, error: "Order tidak ditemukan" },
      { status: 404, headers: NO_STORE },
    );
  }

  const order = orderData as OrderRow;
  const payload = parsed.data;

  if (payload.action === "reactivate") {
    const { error } = await adminClient.rpc("reactivate_cancelled_order", {
      p_order_id: id,
      p_catatan_admin: payload.catatanAdmin ?? "",
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 409, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  if (payload.action === "deactivate_link") {
    const { error } = await adminClient
      .from("orders")
      .update({ link_nonaktif_pada: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  if (payload.action === "update_details") {
    const updates: Record<string, unknown> = {};
    if (payload.catatanAdmin !== undefined) {
      updates.catatan_admin = payload.catatanAdmin;
    }
    if (payload.linkUndanganFinal !== undefined) {
      updates.link_undangan_final = payload.linkUndanganFinal || null;
      if (payload.linkUndanganFinal) {
        updates.link_nonaktif_pada = null;
      }
    }
    const { error } = await adminClient
      .from("orders")
      .update(updates)
      .eq("id", id);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: NO_STORE },
      );
    }
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  const nextStatus = payload.statusOrder;
  if (!nextStatus) {
    return NextResponse.json(
      { ok: false, error: "Status order tujuan wajib diisi" },
      { status: 400, headers: NO_STORE },
    );
  }
  if (!canTransitionOrderStatus(order.status_order, nextStatus, order.status_pembayaran)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Perpindahan status tidak diizinkan. Pastikan pembayaran sudah Lunas / Terverifikasi untuk mulai pengerjaan.",
      },
      { status: 409, headers: NO_STORE },
    );
  }

  const updates: Record<string, unknown> = { status_order: nextStatus };
  if (payload.catatanAdmin !== undefined) {
    updates.catatan_admin = payload.catatanAdmin;
  }
  if (nextStatus === "batal") {
    updates.dibatalkan_pada = new Date().toISOString();
    updates.alasan_batal = "dibatalkan_admin";
  }

  const { error: updateError } = await adminClient
    .from("orders")
    .update(updates)
    .eq("id", id);
  if (updateError) {
    return NextResponse.json(
      { ok: false, error: updateError.message },
      { status: 500, headers: NO_STORE },
    );
  }

  if (nextStatus === "batal" && order.status_order !== "batal" && order.promo_code_id) {
    const { data: promoRow } = await adminClient
      .from("promo_codes")
      .select("kuota_terpakai")
      .eq("id", order.promo_code_id)
      .maybeSingle();
    const used = (promoRow as { kuota_terpakai: number } | null)?.kuota_terpakai ?? 0;
    await adminClient
      .from("promo_codes")
      .update({ kuota_terpakai: Math.max(0, used - 1) })
      .eq("id", order.promo_code_id);
  }

  await adminClient.from("order_status_logs").insert({
    order_id: id,
    jenis: "status_order",
    dari_status: order.status_order,
    ke_status: nextStatus,
    diubah_oleh: "admin",
    catatan: payload.catatanAdmin || `Status order diubah ke ${nextStatus}`,
  });

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
