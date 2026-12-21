import Link from "next/link";
import { PaymentDeadlineCountdown } from "@/components/checkout/PaymentDeadlineCountdown";
import { formatInvoiceDate } from "@/lib/domain/invoice";
import { calculateInvitationActiveUntil } from "@/lib/domain/order";
import { formatRupiah } from "@/lib/domain/pricing";
import {
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/domain";
import type {
  AmplopDigitalTamu,
  DetailMempelaiAcara,
} from "@/lib/domain/order";
import { OrderStatusPills } from "./OrderStatusPills";
import { OrderSupplementaryForm } from "./OrderSupplementaryForm";
import {
  TestimonialForm,
  type ExistingTestimonialData,
} from "./TestimonialForm";

export interface OrderTrackingViewProps {
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly statusOrder: OrderStatus;
  readonly statusPembayaran: PaymentStatus;
  readonly batasBayar: string;
  readonly templateName: string;
  readonly customerName: string;
  readonly namaMempelaiWanita: string;
  readonly namaMempelaiPria: string;
  readonly tanggalAcara: string;
  readonly linkAktifSampai: string | null;
  readonly linkUndanganFinal: string | null;
  readonly linkNonaktifPada: string | null;
  readonly invoice: {
    readonly nomorInvoice: string;
    readonly dibuatPada: string;
    readonly namaPelanggan: string;
    readonly template: string;
    readonly harga: number;
    readonly potonganPromo: number;
    readonly totalBayar: number;
    readonly statusBayar: PaymentStatus;
  } | null;
  readonly paymentPath: string;
  readonly invoicePdfPath: string;
  readonly waHref: string;
  readonly existingTestimonial: ExistingTestimonialData | null;
  readonly detailMempelaiAcara?: Partial<DetailMempelaiAcara> | null;
  readonly amplopDigitalTamu?: Partial<AmplopDigitalTamu> | null;
}

function formatDateOnly(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function isSafeHttpUrl(raw: string | null): raw is string {
  if (!raw) {
    return false;
  }
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function OrderTrackingView({
  kodeOrder,
  trackingToken,
  statusOrder,
  statusPembayaran,
  batasBayar,
  templateName,
  customerName,
  namaMempelaiWanita,
  namaMempelaiPria,
  tanggalAcara,
  linkAktifSampai,
  linkUndanganFinal,
  linkNonaktifPada,
  invoice,
  paymentPath,
  invoicePdfPath,
  waHref,
  existingTestimonial,
  detailMempelaiAcara,
  amplopDigitalTamu,
}: OrderTrackingViewProps) {
  const activeUntilIso =
    linkAktifSampai ??
    calculateInvitationActiveUntil(tanggalAcara).toISOString().slice(0, 10);
  const canShowFinalLink =
    isSafeHttpUrl(linkUndanganFinal) && linkNonaktifPada === null;

  return (
    <div className="mx-auto max-w-[780px] space-y-6">
      <div className="space-y-1">
        <h1
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-lg-size)",
            lineHeight: "var(--text-display-lg-leading)",
            letterSpacing: "var(--text-display-lg-tracking)",
          }}
        >
          Status Order
        </h1>
        <p className="tabular-nums font-[family-name:var(--font-mono)] text-[15px] font-medium text-[var(--color-muted)]">
          {kodeOrder}
        </p>
      </div>

      <OrderStatusPills
        statusOrder={statusOrder}
        statusPembayaran={statusPembayaran}
      />

      {statusOrder === "batal" ? (
        <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-error)] bg-[var(--color-error-surface)] p-4 sm:p-5">
          <p className="text-[14px] font-medium leading-[1.55] text-[var(--color-error)]">
            Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin
            via WhatsApp kalau kamu masih mau order.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full sm:w-auto"
          >
            Konsultasi WA
          </a>
        </div>
      ) : null}

      {statusOrder === "baru" && statusPembayaran === "menunggu_pembayaran" ? (
        <div className="space-y-3">
          <PaymentDeadlineCountdown deadlineIso={batasBayar} />
          <Link href={paymentPath} className="btn-primary w-full sm:w-auto">
            Lanjut Pembayaran QRIS
          </Link>
        </div>
      ) : null}

      {statusOrder === "baru" && statusPembayaran === "bukti_ditolak" ? (
        <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-error)] bg-[var(--color-error-surface)] p-4 sm:p-5">
          <p className="text-[14px] font-medium leading-[1.55] text-[var(--color-error)]">
            Bukti bayar ditolak. Upload ulang bukti bayarnya, atau hubungi admin
            via WhatsApp.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={paymentPath} className="btn-primary w-full sm:w-auto">
              Upload Ulang Bukti Bayar
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full sm:w-auto"
            >
              Konsultasi WA
            </a>
          </div>
        </div>
      ) : null}

      {statusPembayaran === "bukti_diunggah" && statusOrder !== "batal" ? (
        <p className="rounded-[var(--radius-lg)] bg-[var(--color-warning-surface)] px-4 py-3 text-[14px] font-medium leading-[1.55] text-[var(--color-warning)]">
          Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi
          Lunas / Terverifikasi setelah cocok.
        </p>
      ) : null}

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          Detail Order
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-[14px] sm:grid-cols-2">
          <div>
            <dt className="text-[var(--color-muted)]">Tema</dt>
            <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
              {templateName}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Mempelai</dt>
            <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
              {namaMempelaiWanita} &amp; {namaMempelaiPria}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Tanggal Acara</dt>
            <dd className="mt-0.5 tabular-nums font-semibold text-[var(--color-ink)]">
              {formatDateOnly(tanggalAcara)}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-muted)]">Link Aktif Sampai</dt>
            <dd className="mt-0.5 tabular-nums font-semibold text-[var(--color-ink)]">
              {formatDateOnly(activeUntilIso)}
            </dd>
          </div>
        </dl>

        {canShowFinalLink ? (
          <div className="mt-5 border-t border-[var(--color-hairline)] pt-4">
            <a
              href={linkUndanganFinal}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              Buka Link Undangan Final
            </a>
          </div>
        ) : null}
      </section>

      {invoice ? (
        <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
          <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
            Invoice
          </h2>
          <dl className="mt-4 space-y-2.5 text-[14px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Nomor Invoice</dt>
              <dd className="tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--color-ink)]">
                {invoice.nomorInvoice}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Tanggal</dt>
              <dd className="tabular-nums text-[var(--color-ink)]">
                {formatInvoiceDate(invoice.dibuatPada)}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Nama Pelanggan</dt>
              <dd className="font-medium text-[var(--color-ink)]">
                {invoice.namaPelanggan}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Tema</dt>
              <dd className="text-[var(--color-ink)]">{invoice.template}</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Harga</dt>
              <dd className="tabular-nums text-[var(--color-ink)]">
                {formatRupiah(invoice.harga)}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Potongan Promo</dt>
              <dd className="tabular-nums text-[var(--color-ink)]">
                {invoice.potonganPromo > 0
                  ? `-${formatRupiah(invoice.potonganPromo)}`
                  : formatRupiah(0)}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-hairline)] pt-2.5">
              <dt className="font-semibold text-[var(--color-ink)]">
                Total Bayar
              </dt>
              <dd className="tabular-nums font-[family-name:var(--font-display)] text-[18px] font-bold text-[var(--color-primary)]">
                {formatRupiah(invoice.totalBayar)}
              </dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Status Bayar</dt>
              <dd className="font-semibold text-[var(--color-ink)]">
                {PAYMENT_STATUS_LABELS[invoice.statusBayar]}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a href={invoicePdfPath} className="btn-primary w-full sm:w-auto">
              Unduh Invoice
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full sm:w-auto"
            >
              Konsultasi WA
            </a>
          </div>
        </section>
      ) : null}

      {statusPembayaran === "lunas_terverifikasi" ? (
        <OrderSupplementaryForm
          kodeOrder={kodeOrder}
          trackingToken={trackingToken}
          initialDetails={detailMempelaiAcara}
          initialGift={amplopDigitalTamu}
        />
      ) : null}

      {statusOrder === "selesai" ? (
        <TestimonialForm
          kodeOrder={kodeOrder}
          trackingToken={trackingToken}
          orderStatus={statusOrder}
          defaultDisplayName={customerName}
          existingTestimonial={existingTestimonial}
        />
      ) : null}
    </div>
  );
}
