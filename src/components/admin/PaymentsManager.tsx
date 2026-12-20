"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminPaymentItem } from "@/lib/services/admin-dashboard";
import { PaymentVerificationBadge } from "./AdminStatusBadge";

interface PaymentsManagerProps {
  readonly initialPayments: readonly AdminPaymentItem[];
  readonly initialStatus?: string;
}

const TABS = [
  { key: "menunggu", label: "Bukti Diunggah" },
  { key: "terverifikasi", label: "Terverifikasi" },
  { key: "ditolak", label: "Ditolak" },
  { key: "all", label: "Semua" },
] as const;

export function PaymentsManager({
  initialPayments,
  initialStatus = "menunggu",
}: PaymentsManagerProps) {
  const router = useRouter();
  const [filter, setFilter] = useState(initialStatus);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = initialPayments.filter(
    (p) => filter === "all" || p.statusVerifikasi === filter,
  );

  const verify = async (
    paymentId: string,
    statusVerifikasi: "terverifikasi" | "ditolak",
  ) => {
    setBusyId(paymentId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusVerifikasi,
          catatanAdmin: notes[paymentId] ?? "",
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: { message: string };
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal memverifikasi pembayaran.");
        return;
      }
      setFeedback(json.data?.message ?? "Status pembayaran diperbarui.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Pembayaran
        </h1>
        <p className="text-[14px] text-[var(--color-muted)]">
          Cocokkan nominal bukti bayar dengan total bayar order sebelum
          menyetujui.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={filter === tab.key ? "btn-primary" : "btn-secondary"}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Tidak ada data pembayaran pada status ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((p) => {
            const isPdf = p.buktiBayarUrl?.toLowerCase().endsWith(".pdf");
            const canVerify =
              p.statusVerifikasi !== "terverifikasi" &&
              p.orderStatus !== "batal";

            return (
              <article
                key={p.id}
                className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="tabular-nums font-[family-name:var(--font-mono)] text-[14px] font-semibold text-[var(--color-ink)]">
                      {p.kodeOrder}
                    </p>
                    <p className="font-semibold text-[var(--color-ink)]">
                      {p.customerName}
                    </p>
                  </div>
                  <PaymentVerificationBadge status={p.statusVerifikasi} />
                </div>

                <dl className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] bg-[var(--color-surface-card)] p-3 text-[13px]">
                  <div>
                    <dt className="text-[var(--color-muted)]">Nominal Bukti</dt>
                    <dd className="tabular-nums font-bold text-[var(--color-ink)]">
                      {formatRupiah(p.nominal)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--color-muted)]">Total Order</dt>
                    <dd className="tabular-nums font-bold text-[var(--color-primary)]">
                      {formatRupiah(p.orderTotalBayar)}
                    </dd>
                  </div>
                </dl>

                {p.buktiSignedUrl ? (
                  <div className="space-y-2">
                    {isPdf ? (
                      <a
                        href={p.buktiSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary w-full"
                      >
                        Buka Bukti PDF
                      </a>
                    ) : (
                      <a
                        href={p.buktiSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-white p-2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.buktiSignedUrl}
                          alt={`Bukti bayar ${p.kodeOrder}`}
                          className="max-h-60 w-full object-contain"
                        />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-[13px] text-[var(--color-muted)]">
                    File bukti bayar tidak tersedia.
                  </p>
                )}

                {canVerify ? (
                  <div className="space-y-3 border-t border-[var(--color-hairline)] pt-3">
                    <input
                      type="text"
                      placeholder="Catatan admin (opsional)"
                      value={notes[p.id] ?? ""}
                      onChange={(e) =>
                        setNotes({ ...notes, [p.id]: e.target.value })
                      }
                      className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[16px] text-[var(--color-ink)]"
                    />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => verify(p.id, "terverifikasi")}
                        className="btn-primary w-full"
                      >
                        Verifikasi / Lunas
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => verify(p.id, "ditolak")}
                        className="btn-secondary w-full"
                      >
                        Tolak Bukti
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
