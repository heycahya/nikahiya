"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getInitials } from "@/lib/domain/initials";
import { formatInvoiceDate } from "@/lib/domain/invoice";
import type { AdminTestimonialItem } from "@/lib/services/admin-dashboard";
import type { TestimonialStatus } from "@/types/domain";
import { TestimonialStatusBadge } from "./AdminStatusBadge";

interface TestimonialsManagerProps {
  readonly initialItems: readonly AdminTestimonialItem[];
  readonly pendingCount: number;
  readonly initialStatus?: string;
}

const TABS = [
  { key: "menunggu_persetujuan", label: "Menunggu Persetujuan" },
  { key: "disetujui", label: "Disetujui" },
  { key: "ditolak", label: "Ditolak" },
  { key: "disembunyikan", label: "Disembunyikan" },
  { key: "all", label: "Semua" },
] as const;

export function TestimonialsManager({
  initialItems,
  pendingCount,
  initialStatus = "menunggu_persetujuan",
}: TestimonialsManagerProps) {
  const router = useRouter();
  const [filter, setFilter] = useState(initialStatus);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visible = initialItems.filter(
    (t) => filter === "all" || t.statusModerasi === filter,
  );

  const moderate = async (
    id: string,
    payload: { statusModerasi?: TestimonialStatus; urutanTampil?: number },
    msg: string,
  ) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal memoderasi testimoni.");
        return;
      }
      setFeedback(msg);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback("Gagal menghapus testimoni.");
        return;
      }
      setFeedback("Testimoni dihapus.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Testimoni
        </h1>
        <span className="tabular-nums rounded-[var(--radius-pill)] bg-[var(--color-warning-surface)] px-3 py-1 text-[13px] font-semibold text-[var(--color-warning)]">
          {pendingCount} Menunggu Persetujuan
        </span>
      </div>

      <ul className="space-y-1.5 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-4 text-[13px] leading-[1.55] text-[var(--color-body)]">
        <li>
          Admin tidak bisa mengedit rating atau teks ulasan pelanggan. Pilihannya
          cuma menyetujui apa adanya, menolak, atau menyembunyikan.
        </li>
        <li>
          Admin tidak bisa membuat testimoni manual. Semua testimoni harus datang
          dari pelanggan yang ordernya sudah Selesai.
        </li>
      </ul>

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
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Tidak ada testimoni pada status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((t) => (
            <article
              key={t.id}
              className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-card)] font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-primary)]"
                  >
                    {getInitials(t.namaTampilan)}
                  </span>
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">
                      {t.namaTampilan}
                    </p>
                    <p className="tabular-nums text-[13px] text-[var(--color-muted)]">
                      Rating {t.rating} / 5 · {t.templateName}
                    </p>
                  </div>
                </div>
                <TestimonialStatusBadge status={t.statusModerasi} />
              </div>

              <p className="text-[14px] leading-[1.6] text-[var(--color-body)]">
                {t.ulasan}
              </p>

              <p className="text-[12px] text-[var(--color-muted)]">
                Pelanggan: {t.customerName} · Order{" "}
                <span className="font-[family-name:var(--font-mono)]">
                  {t.kodeOrder}
                </span>{" "}
                {t.orderSelesaiPada
                  ? `· Selesai ${formatInvoiceDate(t.orderSelesaiPada)}`
                  : ""}
              </p>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-hairline)] pt-3">
                {t.statusModerasi === "menunggu_persetujuan" ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId === t.id}
                      onClick={() =>
                        moderate(
                          t.id,
                          { statusModerasi: "disetujui" },
                          "Testimoni disetujui.",
                        )
                      }
                      className="btn-primary"
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      disabled={busyId === t.id}
                      onClick={() =>
                        moderate(
                          t.id,
                          { statusModerasi: "ditolak" },
                          "Testimoni ditolak.",
                        )
                      }
                      className="btn-secondary"
                    >
                      Tolak
                    </button>
                  </>
                ) : null}

                {t.statusModerasi === "disetujui" ? (
                  <button
                    type="button"
                    disabled={busyId === t.id}
                    onClick={() =>
                      moderate(
                        t.id,
                        { statusModerasi: "disembunyikan" },
                        "Testimoni disembunyikan.",
                      )
                    }
                    className="btn-secondary"
                  >
                    Sembunyikan
                  </button>
                ) : null}

                {t.statusModerasi === "disembunyikan" ? (
                  <button
                    type="button"
                    disabled={busyId === t.id}
                    onClick={() =>
                      moderate(
                        t.id,
                        { statusModerasi: "disetujui" },
                        "Testimoni ditampilkan lagi.",
                      )
                    }
                    className="btn-primary"
                  >
                    Tampilkan Lagi
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={busyId === t.id || t.urutanTampil <= 0}
                  onClick={() =>
                    moderate(
                      t.id,
                      { urutanTampil: Math.max(0, t.urutanTampil - 1) },
                      "Urutan diperbarui.",
                    )
                  }
                  className="btn-secondary"
                >
                  Atur Urutan ↑
                </button>
                <button
                  type="button"
                  disabled={busyId === t.id}
                  onClick={() =>
                    moderate(
                      t.id,
                      { urutanTampil: t.urutanTampil + 1 },
                      "Urutan diperbarui.",
                    )
                  }
                  className="btn-secondary"
                >
                  Atur Urutan ↓
                </button>
                <Link
                  href={`/admin/order?detail=${encodeURIComponent(t.orderId)}`}
                  className="btn-secondary"
                >
                  Lihat Order
                </Link>
                <button
                  type="button"
                  disabled={busyId === t.id}
                  onClick={() => remove(t.id)}
                  className="btn-secondary"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
