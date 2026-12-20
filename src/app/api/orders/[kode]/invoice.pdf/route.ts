import { NextResponse } from "next/server";
import { buildInvoicePdfFilename } from "@/lib/domain/invoice";
import { calculateInvitationActiveUntil } from "@/lib/domain/order";
import { generateInvoicePdfBuffer } from "@/lib/services/invoice-pdf";
import { getOrderTrackingByToken } from "@/lib/services/orders";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ kode: string }> },
) {
  const { kode } = await context.params;
  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  let kodeOrder: string;
  try {
    kodeOrder = decodeURIComponent(kode);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Kode order tidak valid" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const detail = await getOrderTrackingByToken(kodeOrder, token);
    if (!detail || !detail.invoice) {
      return NextResponse.json(
        { ok: false, error: "Invoice tidak ditemukan" },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    const activeUntil =
      detail.order.link_aktif_sampai ??
      calculateInvitationActiveUntil(detail.order.tanggal_acara)
        .toISOString()
        .slice(0, 10);

    const pdfBuffer = generateInvoicePdfBuffer({
      nomorInvoice: detail.invoice.nomor_invoice,
      kodeOrder: detail.order.kode_order,
      dibuatPada: detail.invoice.dibuat_pada,
      namaPelanggan: detail.invoice.nama_pelanggan,
      namaMempelaiWanita: detail.order.nama_mempelai_wanita,
      namaMempelaiPria: detail.order.nama_mempelai_pria,
      tanggalAcara: detail.order.tanggal_acara,
      linkAktifSampai: activeUntil,
      tema: detail.invoice.template,
      harga: detail.invoice.harga,
      potonganPromo: detail.invoice.potongan_promo,
      totalBayar: detail.invoice.total_bayar,
      statusBayar: detail.invoice.status_bayar,
    });

    const filename = buildInvoicePdfFilename(detail.order.kode_order);
    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error membuat PDF invoice", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Gagal membuat file invoice" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
