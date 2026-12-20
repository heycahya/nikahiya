"use client";

import Link from "next/link";
import { useState } from "react";
import {
  buildInvoicePdfPath,
  formatInvoiceDate,
} from "@/lib/domain/invoice";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminInvoiceItem } from "@/lib/services/admin-dashboard";
import { PaymentStatusBadge } from "./AdminStatusBadge";

interface InvoicesManagerProps {
  readonly initialInvoices: readonly AdminInvoiceItem[];
}

export function InvoicesManager({ initialInvoices }: InvoicesManagerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, pdfPath: string) => {
    try {
      const fullUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}${pdfPath}`
          : pdfPath;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Invoice
        </h1>
        <p className="text-[14px] text-[var(--color-muted)]">
          Nomor dan nominal invoice bersifat immutable setelah dibuat.
        </p>
      </div>

      {initialInvoices.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Belum ada invoice.
        </div>
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {initialInvoices.map((inv) => {
              const pdfPath = buildInvoicePdfPath(
                inv.kodeOrder,
                inv.trackingToken,
              );
              return (
                <article
                  key={inv.id}
                  className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="tabular-nums font-[family-name:var(--font-mono)] text-[14px] font-semibold text-[var(--color-ink)]">
                        {inv.nomorInvoice}
                      </p>
                      <p className="font-semibold text-[var(--color-ink)]">
                        {inv.namaPelanggan}
                      </p>
                      <p className="text-[12px] text-[var(--color-muted)]">
                        {inv.template} · {formatInvoiceDate(inv.dibuatPada)}
                      </p>
                    </div>
                    <p className="tabular-nums font-bold text-[var(--color-primary)]">
                      {formatRupiah(inv.totalBayar)}
                    </p>
                  </div>
                  <PaymentStatusBadge status={inv.statusBayar} />
                  <div className="flex flex-wrap gap-2">
                    <a href={pdfPath} className="btn-primary flex-1 text-[13px]">
                      Unduh PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(inv.id, pdfPath)}
                      className="btn-secondary text-[13px]"
                    >
                      {copiedId === inv.id ? "Tersalin" : "Salin Link"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] lg:block">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[var(--color-hairline)] bg-[var(--color-surface-card)] text-[12px] uppercase tracking-[0.04em] text-[var(--color-muted)]">
                <tr>
                  <th className="px-4 py-3">Nomor Invoice</th>
                  <th className="px-4 py-3">Kode Order</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Theme</th>
                  <th className="px-4 py-3">Total Bayar</th>
                  <th className="px-4 py-3">Status Bayar</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-hairline-soft)]">
                {initialInvoices.map((inv) => {
                  const pdfPath = buildInvoicePdfPath(
                    inv.kodeOrder,
                    inv.trackingToken,
                  );
                  return (
                    <tr key={inv.id}>
                      <td className="px-4 py-3 tabular-nums font-[family-name:var(--font-mono)] font-semibold">
                        {inv.nomorInvoice}
                      </td>
                      <td className="px-4 py-3 tabular-nums font-[family-name:var(--font-mono)]">
                        {inv.kodeOrder}
                      </td>
                      <td className="px-4 py-3">{inv.namaPelanggan}</td>
                      <td className="px-4 py-3">{inv.template}</td>
                      <td className="px-4 py-3 tabular-nums font-semibold">
                        {formatRupiah(inv.totalBayar)}
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={inv.statusBayar} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <a
                            href={pdfPath}
                            className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                          >
                            Unduh
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(inv.id, pdfPath)}
                            className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                          >
                            {copiedId === inv.id ? "Tersalin" : "Salin Link"}
                          </button>
                          <Link
                            href={`/admin/order?detail=${encodeURIComponent(inv.orderId)}`}
                            className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                          >
                            Order
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
