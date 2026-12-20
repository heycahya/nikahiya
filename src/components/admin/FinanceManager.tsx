"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatInvoiceDate } from "@/lib/domain/invoice";
import { formatRupiah } from "@/lib/domain/pricing";
import type {
  AdminFinancePeriod,
  AdminFinanceSummary,
} from "@/lib/services/admin-dashboard";

interface FinanceManagerProps {
  readonly summary: AdminFinanceSummary;
}

const PERIODS: ReadonlyArray<{ readonly key: AdminFinancePeriod; readonly label: string }> = [
  { key: "harian", label: "Harian" },
  { key: "mingguan", label: "Mingguan" },
  { key: "bulanan", label: "Bulanan" },
];

export function FinanceManager({ summary }: FinanceManagerProps) {
  const router = useRouter();
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);

  const visibleEntries = selectedBucket
    ? summary.entries.filter((e) => e.periodKey === selectedBucket)
    : summary.entries;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Keuangan
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            Hanya menghitung pembayaran Lunas / Terverifikasi dari order non-batal.
          </p>
        </div>
        <a
          href={`/api/admin/export?type=finance&period=${summary.period}`}
          className="btn-primary"
        >
          Ekspor CSV
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => {
              setSelectedBucket(null);
              router.push(`/admin/keuangan?period=${p.key}`);
            }}
            className={
              summary.period === p.key ? "btn-primary" : "btn-secondary"
            }
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-muted)]">
            Total Pemasukan
          </p>
          <p className="mt-1 tabular-nums font-[family-name:var(--font-display)] text-[28px] font-bold text-[var(--color-primary)]">
            {formatRupiah(summary.totalIncome)}
          </p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-muted)]">
            Jumlah Transaksi
          </p>
          <p className="mt-1 tabular-nums font-[family-name:var(--font-display)] text-[28px] font-bold text-[var(--color-ink)]">
            {summary.transactionCount}
          </p>
        </div>
      </div>

      {summary.buckets.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Belum ada pemasukan terverifikasi.
        </div>
      ) : (
        <div className="space-y-4">
          <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
                Rekap per Periode
              </h2>
              {selectedBucket ? (
                <button
                  type="button"
                  onClick={() => setSelectedBucket(null)}
                  className="btn-secondary min-h-[36px] px-3 py-1.5 text-[12px]"
                >
                  Tampilkan Semua
                </button>
              ) : null}
            </div>
            <ul className="mt-3 divide-y divide-[var(--color-hairline-soft)]">
              {summary.buckets.map((b) => (
                <li key={b.key}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedBucket(selectedBucket === b.key ? null : b.key)
                    }
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 px-2 py-2.5 text-left text-[14px] transition-colors hover:bg-[var(--color-surface-card)] ${
                      selectedBucket === b.key
                        ? "bg-[var(--color-surface-card)] font-semibold"
                        : ""
                    }`}
                  >
                    <span className="tabular-nums font-[family-name:var(--font-mono)] text-[var(--color-ink)]">
                      {b.label}
                    </span>
                    <span className="tabular-nums text-[var(--color-muted)]">
                      {b.count} trx ·{" "}
                      <strong className="text-[var(--color-primary)]">
                        {formatRupiah(b.total)}
                      </strong>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 sm:p-5">
            <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
              Pembayaran Terverifikasi Penyusun
            </h2>
            <ul className="mt-3 space-y-2">
              {visibleEntries.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--color-surface-card)] px-3 py-2.5 text-[13px]"
                >
                  <div>
                    <Link
                      href={`/admin/order?detail=${encodeURIComponent(entry.orderId)}`}
                      className="tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--color-primary)] underline underline-offset-2"
                    >
                      {entry.kodeOrder}
                    </Link>{" "}
                    · {entry.customerName} ({entry.templateName})
                    <p className="text-[12px] text-[var(--color-muted)]">
                      {formatInvoiceDate(entry.diverifikasiPada)}
                    </p>
                  </div>
                  <span className="tabular-nums font-bold text-[var(--color-ink)]">
                    {formatRupiah(entry.nominal)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
