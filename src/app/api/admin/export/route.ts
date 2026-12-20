import { NextResponse } from "next/server";
import { buildCsvDocument } from "@/lib/domain/csv";
import {
  getAdminCustomers,
  getAdminFinanceSummary,
  getAdminOrders,
  requireAdminApi,
  type AdminFinancePeriod,
} from "@/lib/services/admin-dashboard";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types/domain";

export const dynamic = "force-dynamic";

function csvResponse(filename: string, csv: string): Response {
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const type = url.searchParams.get("type");

  if (type === "orders") {
    const orders = await getAdminOrders({
      search: url.searchParams.get("search") ?? undefined,
      statusOrder: url.searchParams.get("status") ?? undefined,
      statusPembayaran: url.searchParams.get("payment") ?? undefined,
    });
    const csv = buildCsvDocument(
      [
        "Kode Order",
        "Nomor Invoice",
        "Nama Pelanggan",
        "Nomor WhatsApp",
        "Email",
        "Theme",
        "Tanggal Acara",
        "Total Bayar",
        "Status Order",
        "Status Pembayaran",
        "Batas Bayar",
        "Tanggal Dibuat",
      ],
      orders.map((o) => [
        o.kodeOrder,
        o.nomorInvoice ?? "",
        o.customerName,
        o.customerWhatsApp,
        o.customerEmail,
        o.templateName,
        o.tanggalAcara,
        o.totalBayar,
        ORDER_STATUS_LABELS[o.statusOrder],
        PAYMENT_STATUS_LABELS[o.statusPembayaran],
        o.batasBayar,
        o.dibuatPada,
      ]),
    );
    return csvResponse("nikahiya-orders.csv", csv);
  }

  if (type === "customers") {
    const customers = await getAdminCustomers({
      search: url.searchParams.get("search") ?? undefined,
      segment: url.searchParams.get("segment") ?? undefined,
      theme: url.searchParams.get("theme") ?? undefined,
    });
    const csv = buildCsvDocument(
      [
        "Nama",
        "Nomor WhatsApp",
        "Nomor WA Normal",
        "Email",
        "Theme",
        "Segmen Pembelian",
        "Jumlah Order",
        "Order Terakhir",
      ],
      customers.map((c) => [
        c.nama,
        c.nomorWhatsApp,
        c.nomorWhatsAppNormalized,
        c.email,
        c.themes.join(" | "),
        c.purchaseSegment === "sudah_lunas" ? "Sudah Lunas" : "Belum Bayar",
        c.orderCount,
        c.lastOrderAt ?? "",
      ]),
    );
    return csvResponse("nikahiya-pelanggan.csv", csv);
  }

  if (type === "finance") {
    const rawPeriod = url.searchParams.get("period");
    const period: AdminFinancePeriod =
      rawPeriod === "harian" || rawPeriod === "mingguan" || rawPeriod === "bulanan"
        ? rawPeriod
        : "bulanan";
    const summary = await getAdminFinanceSummary(period);
    const csv = buildCsvDocument(
      [
        "Periode",
        "Kode Order",
        "Nama Pelanggan",
        "Theme",
        "Nominal Terverifikasi",
        "Tanggal Verifikasi",
      ],
      summary.entries.map((e) => [
        e.periodKey,
        e.kodeOrder,
        e.customerName,
        e.templateName,
        e.nominal,
        e.diverifikasiPada,
      ]),
    );
    return csvResponse(`nikahiya-keuangan-${period}.csv`, csv);
  }

  return NextResponse.json(
    { ok: false, error: "Tipe ekspor tidak valid" },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}
