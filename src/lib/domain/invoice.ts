import { PAYMENT_STATUS_LABELS, type PaymentStatus } from "@/types/domain";
import { formatRupiah } from "./pricing";

export interface InvoiceSnapshotInput {
  readonly nomorInvoice: string;
  readonly dibuatPada: Date | string;
  readonly namaPelanggan: string;
  readonly tema: string;
  readonly harga: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly statusBayar: PaymentStatus;
}

export interface InvoiceSnapshot {
  readonly nomorInvoice: string;
  readonly tanggal: string;
  readonly namaPelanggan: string;
  readonly tema: string;
  readonly harga: number;
  readonly hargaLabel: string;
  readonly potonganPromo: number;
  readonly potonganPromoLabel: string;
  readonly totalBayar: number;
  readonly totalBayarLabel: string;
  readonly statusBayar: PaymentStatus;
  readonly statusBayarLabel: string;
}

const INVOICE_NUMBER_PATTERN = /^INV\/NKH-\d{4}-\d{4,}$/;

export function formatInvoiceDate(value: Date | string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Tanggal invoice tidak valid");
  }
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function buildInvoiceSnapshot(
  input: InvoiceSnapshotInput,
): InvoiceSnapshot {
  if (!INVOICE_NUMBER_PATTERN.test(input.nomorInvoice)) {
    throw new Error("Format nomor invoice tidak valid");
  }
  if (input.totalBayar !== input.harga - input.potonganPromo) {
    throw new Error("Total bayar invoice tidak cocok dengan harga dan potongan");
  }

  return {
    nomorInvoice: input.nomorInvoice,
    tanggal: formatInvoiceDate(input.dibuatPada),
    namaPelanggan: input.namaPelanggan,
    tema: input.tema,
    harga: input.harga,
    hargaLabel: formatRupiah(input.harga),
    potonganPromo: input.potonganPromo,
    potonganPromoLabel: formatRupiah(input.potonganPromo),
    totalBayar: input.totalBayar,
    totalBayarLabel: formatRupiah(input.totalBayar),
    statusBayar: input.statusBayar,
    statusBayarLabel: PAYMENT_STATUS_LABELS[input.statusBayar],
  };
}

export function buildTrackingPath(
  kodeOrder: string,
  trackingToken: string,
): string {
  return `/order/${encodeURIComponent(kodeOrder)}?token=${encodeURIComponent(trackingToken)}`;
}

export function buildCheckoutPaymentPath(
  kodeOrder: string,
  trackingToken: string,
): string {
  return `/checkout/bayar/${encodeURIComponent(kodeOrder)}?token=${encodeURIComponent(trackingToken)}`;
}

export function buildCheckoutCompletePath(
  kodeOrder: string,
  trackingToken: string,
): string {
  return `/checkout/selesai/${encodeURIComponent(kodeOrder)}?token=${encodeURIComponent(trackingToken)}`;
}

export function buildInvoicePdfFilename(kodeOrder: string): string {
  const safeCode = kodeOrder.replace(/[^A-Za-z0-9-]/g, "");
  return `INV-${safeCode}.pdf`;
}

export function buildInvoicePdfPath(
  kodeOrder: string,
  trackingToken: string,
): string {
  return `/api/orders/${encodeURIComponent(kodeOrder)}/invoice.pdf?token=${encodeURIComponent(trackingToken)}`;
}
