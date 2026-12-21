"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buildTrackingPath } from "@/lib/domain/invoice";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminOrderItem } from "@/lib/services/admin-dashboard";
import type { OrderStatusLogRow } from "@/types/database";
import {
  canTransitionOrderStatus,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
} from "@/types/domain";
import { OrderStatusBadge, PaymentStatusBadge } from "./AdminStatusBadge";

interface OrdersManagerProps {
  readonly initialOrders: readonly AdminOrderItem[];
  readonly activeTemplates: readonly { readonly slug: string; readonly nama: string }[];
  readonly initialStatusFilter?: string;
  readonly initialDetailId?: string;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-[16px] text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none";

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function OrdersManager({
  initialOrders,
  activeTemplates,
  initialStatusFilter = "all",
  initialDetailId,
}: OrdersManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialDetailId ?? null,
  );
  const selected = selectedId
    ? (initialOrders.find((o) => o.id === selectedId) ?? null)
    : null;
  const [logs, setLogs] = useState<readonly OrderStatusLogRow[]>([]);
  const [catatanAdmin, setCatatanAdmin] = useState(selected?.catatanAdmin ?? "");
  const [linkFinal, setLinkFinal] = useState(selected?.linkUndanganFinal ?? "");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showManual, setShowManual] = useState(false);

  const [manual, setManual] = useState({
    namaPemesan: "",
    nomorWhatsApp: "",
    email: "",
    namaMempelaiWanita: "",
    namaPanggilanWanita: "",
    namaMempelaiPria: "",
    namaPanggilanPria: "",
    tanggalAcara: "",
    jamAcara: "",
    namaLokasi: "",
    kotaAcara: "",
    templateSlug: activeTemplates[0]?.slug ?? "",
    kodePromo: "",
    catatan: "",
  });

  const filtered = initialOrders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.kodeOrder.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerWhatsApp.toLowerCase().includes(q) ||
      o.customerWhatsAppNormalized.includes(q) ||
      (o.nomorInvoice?.toLowerCase().includes(q) ?? false);
    const matchStatus = statusFilter === "all" || o.statusOrder === statusFilter;
    const matchPayment =
      paymentFilter === "all" || o.statusPembayaran === paymentFilter;
    return matchSearch && matchStatus && matchPayment;
  });

  const loadLogs = async (orderId: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`);
      const json = (await res.json()) as {
        ok: boolean;
        data?: { logs: readonly OrderStatusLogRow[] };
      };
      if (json.ok && json.data) {
        setLogs(json.data.logs);
      }
    } catch {
      setLogs([]);
    }
  };

  const openDetail = async (order: AdminOrderItem) => {
    setSelectedId(order.id);
    setCatatanAdmin(order.catatanAdmin);
    setLinkFinal(order.linkUndanganFinal ?? "");
    setFeedback(null);
    setLogs([]);
    await loadLogs(order.id);
  };

  const patchOrder = async (payload: Record<string, unknown>, okMsg: string) => {
    if (!selected) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal memperbarui order.");
        return;
      }
      setFeedback(okMsg);
      await loadLogs(selected.id);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...manual,
          kodePromo: manual.kodePromo.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal membuat order manual.");
        return;
      }
      setShowManual(false);
      setManual({
        namaPemesan: "",
        nomorWhatsApp: "",
        email: "",
        namaMempelaiWanita: "",
        namaPanggilanWanita: "",
        namaMempelaiPria: "",
        namaPanggilanPria: "",
        tanggalAcara: "",
        jamAcara: "",
        namaLokasi: "",
        kotaAcara: "",
        templateSlug: activeTemplates[0]?.slug ?? "",
        kodePromo: "",
        catatan: "",
      });
      setFeedback("Order manual berhasil dibuat.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  };

  const exportUrl = `/api/admin/export?type=orders&search=${encodeURIComponent(search)}&status=${encodeURIComponent(statusFilter)}&payment=${encodeURIComponent(paymentFilter)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Order
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            {filtered.length} order ditampilkan
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={exportUrl} className="btn-secondary">
            Ekspor CSV
          </a>
          <button
            type="button"
            onClick={() => setShowManual((v) => !v)}
            className="btn-primary"
          >
            {showManual ? "Tutup Form" : "Tambah Order Manual"}
          </button>
        </div>
      </div>

      {feedback ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      {showManual ? (
        <form
          onSubmit={handleManualSubmit}
          className="grid grid-cols-1 gap-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 sm:grid-cols-2 sm:p-6"
        >
          <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)] sm:col-span-2">
            Tambah Order Manual (WhatsApp)
          </h2>
          <input
            required
            placeholder="Nama Pemesan"
            value={manual.namaPemesan}
            onChange={(e) => setManual({ ...manual, namaPemesan: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Nomor WhatsApp"
            value={manual.nomorWhatsApp}
            onChange={(e) => setManual({ ...manual, nomorWhatsApp: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={manual.email}
            onChange={(e) => setManual({ ...manual, email: e.target.value })}
            className={INPUT_CLASS}
          />
          <select
            value={manual.templateSlug}
            onChange={(e) => setManual({ ...manual, templateSlug: e.target.value })}
            className={INPUT_CLASS}
          >
            {activeTemplates.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.nama}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Nama Lengkap Mempelai Wanita"
            value={manual.namaMempelaiWanita}
            onChange={(e) =>
              setManual({ ...manual, namaMempelaiWanita: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Nama Panggilan Wanita"
            value={manual.namaPanggilanWanita}
            onChange={(e) =>
              setManual({ ...manual, namaPanggilanWanita: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Nama Lengkap Mempelai Pria"
            value={manual.namaMempelaiPria}
            onChange={(e) =>
              setManual({ ...manual, namaMempelaiPria: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Nama Panggilan Pria"
            value={manual.namaPanggilanPria}
            onChange={(e) =>
              setManual({ ...manual, namaPanggilanPria: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            type="date"
            value={manual.tanggalAcara}
            onChange={(e) => setManual({ ...manual, tanggalAcara: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Jam Acara (mis. 08.00 WIB)"
            value={manual.jamAcara}
            onChange={(e) => setManual({ ...manual, jamAcara: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Nama Lokasi"
            value={manual.namaLokasi}
            onChange={(e) => setManual({ ...manual, namaLokasi: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Kota"
            value={manual.kotaAcara}
            onChange={(e) => setManual({ ...manual, kotaAcara: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            placeholder="Kode Promo (opsional)"
            value={manual.kodePromo}
            onChange={(e) => setManual({ ...manual, kodePromo: e.target.value })}
            className={INPUT_CLASS}
          />
          <textarea
            rows={2}
            placeholder="Catatan (opsional)"
            value={manual.catatan}
            onChange={(e) => setManual({ ...manual, catatan: e.target.value })}
            className={`${INPUT_CLASS} sm:col-span-2`}
          />
          <button
            type="submit"
            disabled={busy || activeTemplates.length === 0}
            className="btn-primary sm:col-span-2 sm:w-auto"
          >
            {busy ? "Menyimpan..." : "Buat Order Manual"}
          </button>
        </form>
      ) : null}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="search"
          aria-label="Cari order"
          placeholder="Cari nama, WA, kode order, invoice..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={INPUT_CLASS}
        />
        <select
          aria-label="Filter status order"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">Semua Status Order</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter status pembayaran"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">Semua Status Pembayaran</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PAYMENT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Belum ada order yang cocok.
        </div>
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {filtered.map((o) => (
              <article
                key={o.id}
                className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="tabular-nums font-[family-name:var(--font-mono)] text-[14px] font-semibold text-[var(--color-ink)]">
                      {o.kodeOrder}
                    </p>
                    <p className="font-semibold text-[var(--color-ink)]">
                      {o.customerName}
                    </p>
                    <p className="text-[13px] text-[var(--color-muted)]">
                      {o.templateName} · {formatShortDate(o.tanggalAcara)}
                    </p>
                  </div>
                  <p className="tabular-nums font-[family-name:var(--font-display)] font-bold text-[var(--color-primary)]">
                    {formatRupiah(o.totalBayar)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <OrderStatusBadge status={o.statusOrder} />
                  <PaymentStatusBadge status={o.statusPembayaran} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openDetail(o)}
                    className="btn-primary flex-1 text-[13px]"
                  >
                    Lihat Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(o.id, o.kodeOrder)}
                    className="btn-secondary text-[13px]"
                  >
                    {copiedId === o.id ? "Tersalin" : "Salin"}
                  </button>
                  <a
                    href={`https://wa.me/${o.customerWhatsAppNormalized}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-[13px]"
                  >
                    WA
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] lg:block">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[var(--color-hairline)] bg-[var(--color-surface-card)] text-[12px] uppercase tracking-[0.04em] text-[var(--color-muted)]">
                <tr>
                  <th className="px-4 py-3">Kode Order</th>
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Theme</th>
                  <th className="px-4 py-3">Acara</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status Order</th>
                  <th className="px-4 py-3">Pembayaran</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-hairline-soft)]">
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 tabular-nums font-[family-name:var(--font-mono)] font-medium text-[var(--color-ink)]">
                      {o.kodeOrder}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[var(--color-ink)]">
                        {o.customerName}
                      </p>
                      <p className="text-[12px] text-[var(--color-muted)]">
                        {o.customerWhatsApp}
                      </p>
                    </td>
                    <td className="px-4 py-3">{o.templateName}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {formatShortDate(o.tanggalAcara)}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold">
                      {formatRupiah(o.totalBayar)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={o.statusOrder} />
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusBadge status={o.statusPembayaran} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(o)}
                          className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(o.id, o.kodeOrder)}
                          className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        >
                          {copiedId === o.id ? "Tersalin" : "Salin"}
                        </button>
                        <a
                          href={`https://wa.me/${o.customerWhatsAppNormalized}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        >
                          WA
                        </a>
                        <Link
                          href={buildTrackingPath(o.kodeOrder, o.trackingToken)}
                          target="_blank"
                          className="btn-secondary min-h-[36px] px-2.5 py-1.5 text-[12px]"
                        >
                          Tracking
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selected ? (
        <section className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-primary)] bg-[var(--color-canvas)] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-[20px] font-bold text-[var(--color-ink)]">
                Detail {selected.kodeOrder}
              </h2>
              <p className="text-[13px] text-[var(--color-muted)]">
                {selected.customerName} ({selected.customerWhatsApp}) ·{" "}
                {selected.namaMempelaiWanita} &amp; {selected.namaMempelaiPria}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="btn-secondary"
            >
              Tutup
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <OrderStatusBadge status={selected.statusOrder} />
            <PaymentStatusBadge status={selected.statusPembayaran} />
            <Link
              href={buildTrackingPath(selected.kodeOrder, selected.trackingToken)}
              target="_blank"
              className="btn-secondary text-[13px]"
            >
              Buka Tracking / Invoice
            </Link>
          </div>

          {selected.catatanPelanggan ? (
            <p className="rounded-[var(--radius-md)] bg-[var(--color-surface-card)] px-4 py-3 text-[13px] text-[var(--color-body)]">
              Catatan pelanggan: {selected.catatanPelanggan}
            </p>
          ) : null}

          <div className="space-y-2">
            <p className="text-[14px] font-semibold text-[var(--color-ink)]">
              Ubah Status Order
            </p>
            <div className="flex flex-wrap gap-2">
              {selected.statusOrder === "batal" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    patchOrder(
                      { action: "reactivate", catatanAdmin },
                      "Order diaktifkan kembali.",
                    )
                  }
                  className="btn-primary"
                >
                  Aktifkan Kembali Order Batal
                </button>
              ) : (
                ORDER_STATUSES.filter((next: OrderStatus) =>
                  canTransitionOrderStatus(
                    selected.statusOrder,
                    next,
                    selected.statusPembayaran,
                  ),
                ).map((next) => (
                  <button
                    key={next}
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchOrder(
                        { action: "update_status", statusOrder: next, catatanAdmin },
                        `Status diubah ke ${ORDER_STATUS_LABELS[next]}.`,
                      )
                    }
                    className={
                      next === "batal" ? "btn-secondary" : "btn-primary"
                    }
                  >
                    Jadikan {ORDER_STATUS_LABELS[next]}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[14px] font-semibold text-[var(--color-ink)]">
                Link Undangan Final
              </label>
              <input
                type="url"
                value={linkFinal}
                onChange={(e) => setLinkFinal(e.target.value)}
                placeholder="https://..."
                className={INPUT_CLASS}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[14px] font-semibold text-[var(--color-ink)]">
                Catatan Admin
              </label>
              <input
                type="text"
                value={catatanAdmin}
                onChange={(e) => setCatatanAdmin(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                patchOrder(
                  {
                    action: "update_details",
                    catatanAdmin,
                    linkUndanganFinal: linkFinal,
                  },
                  "Detail order disimpan.",
                )
              }
              className="btn-primary"
            >
              Simpan Catatan &amp; Link
            </button>
            {selected.linkUndanganFinal && !selected.linkNonaktifPada ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  patchOrder(
                    { action: "deactivate_link" },
                    "Link undangan dinonaktifkan.",
                  )
                }
                className="btn-secondary"
              >
                Nonaktifkan Link Undangan
              </button>
            ) : null}
          </div>

          {logs.length > 0 ? (
            <div className="border-t border-[var(--color-hairline)] pt-4">
              <h3 className="text-[14px] font-semibold text-[var(--color-ink)]">
                Riwayat Status
              </h3>
              <ul className="mt-2 space-y-1.5 text-[13px] text-[var(--color-muted)]">
                {logs.map((log) => (
                  <li key={log.id}>
                    <span className="font-medium text-[var(--color-ink)]">
                      {log.ke_status}
                    </span>{" "}
                    ({log.diubah_oleh}) — {log.catatan} ·{" "}
                    {formatShortDate(log.dibuat_pada)}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
