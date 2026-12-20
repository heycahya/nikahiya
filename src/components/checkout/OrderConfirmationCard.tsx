"use client";

import Link from "next/link";
import { useState } from "react";
import type { PaymentStatus } from "@/types/domain";

interface OrderConfirmationCardProps {
  readonly kodeOrder: string;
  readonly nomorInvoice: string;
  readonly trackingPath: string;
  readonly invoicePdfPath: string;
  readonly waHref: string;
  readonly statusPembayaran: PaymentStatus;
}

export function OrderConfirmationCard({
  kodeOrder,
  nomorInvoice,
  trackingPath,
  invoicePdfPath,
  waHref,
  statusPembayaran,
}: OrderConfirmationCardProps) {
  const [copiedKey, setCopiedKey] = useState<"kode" | "link" | null>(null);

  const handleCopy = async (key: "kode" | "link", value: string) => {
    try {
      const target =
        key === "link" && typeof window !== "undefined"
          ? `${window.location.origin}${value}`
          : value;
      await navigator.clipboard.writeText(target);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section className="mx-auto mt-6 max-w-[600px] space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-8">
      <div className="space-y-2">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-success-surface)] text-[var(--color-success)]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-[26px] font-bold text-[var(--color-ink)] sm:text-[32px]">
          Order Diterima
        </h1>
        <p className="text-[15px] leading-[1.6] text-[var(--color-body)]">
          Simpan kode order dan link tracking di bawah ini. Kamu bisa cek status
          order, status pembayaran, dan invoice dari link itu, tanpa perlu
          login.
        </p>
      </div>

      {statusPembayaran === "bukti_diunggah" ? (
        <p className="rounded-[var(--radius-md)] bg-[var(--color-warning-surface)] px-4 py-3 text-[14px] font-medium leading-[1.55] text-[var(--color-warning)]">
          Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi
          Lunas / Terverifikasi setelah cocok.
        </p>
      ) : null}

      <dl className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <dt className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
              Kode Order
            </dt>
            <dd className="tabular-nums font-[family-name:var(--font-mono)] text-[16px] font-semibold text-[var(--color-ink)]">
              {kodeOrder}
            </dd>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("kode", kodeOrder)}
            className="btn-secondary px-3 py-2 text-[13px]"
          >
            {copiedKey === "kode" ? "Tersalin" : "Salin"}
          </button>
        </div>

        <div className="border-t border-[var(--color-hairline)] pt-3">
          <dt className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
            Invoice
          </dt>
          <dd className="tabular-nums font-[family-name:var(--font-mono)] text-[15px] font-semibold text-[var(--color-ink)]">
            {nomorInvoice}
          </dd>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-hairline)] pt-3">
          <div className="min-w-0">
            <dt className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
              Link Tracking
            </dt>
            <dd className="truncate">
              <Link
                href={trackingPath}
                className="font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-primary)] underline underline-offset-4"
              >
                {trackingPath}
              </Link>
            </dd>
          </div>
          <button
            type="button"
            onClick={() => handleCopy("link", trackingPath)}
            className="btn-secondary px-3 py-2 text-[13px]"
          >
            {copiedKey === "link" ? "Tersalin" : "Salin Link"}
          </button>
        </div>
      </dl>

      <div className="flex flex-col gap-3 sm:flex-row">
        <a href={invoicePdfPath} className="btn-primary w-full">
          Unduh Invoice
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full"
        >
          Konsultasi WA
        </a>
      </div>

      <p className="text-[13px] leading-[1.55] text-[var(--color-muted)]">
        Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap
        diterima. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x.
      </p>
    </section>
  );
}
