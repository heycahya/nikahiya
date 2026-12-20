"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminCustomerItem } from "@/lib/services/admin-dashboard";
import { OrderStatusBadge, PaymentStatusBadge } from "./AdminStatusBadge";

interface CustomersManagerProps {
  readonly initialCustomers: readonly AdminCustomerItem[];
  readonly themeNames: readonly string[];
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-2 text-[16px] text-[var(--color-ink)]";

export function CustomersManager({
  initialCustomers,
  themeNames,
}: CustomersManagerProps) {
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [theme, setTheme] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = initialCustomers.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.nama.toLowerCase().includes(q) ||
      c.nomorWhatsApp.toLowerCase().includes(q) ||
      c.nomorWhatsAppNormalized.includes(q) ||
      c.email.toLowerCase().includes(q);
    const matchSeg = segment === "all" || c.purchaseSegment === segment;
    const matchTheme = theme === "all" || c.themes.includes(theme);
    return matchSearch && matchSeg && matchTheme;
  });

  const exportUrl = `/api/admin/export?type=customers&search=${encodeURIComponent(search)}&segment=${encodeURIComponent(segment)}&theme=${encodeURIComponent(theme)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Pelanggan
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            Ekspor CSV untuk broadcast promosi manual lewat WhatsApp.
          </p>
        </div>
        <a href={exportUrl} className="btn-primary">
          Ekspor CSV
        </a>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <input
          type="search"
          aria-label="Cari pelanggan"
          placeholder="Cari nama, WA, atau email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={INPUT_CLASS}
        />
        <select
          aria-label="Filter segmen pembelian"
          value={segment}
          onChange={(e) => setSegment(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">Semua Pelanggan</option>
          <option value="sudah_lunas">Sudah Lunas</option>
          <option value="belum_bayar">Belum Bayar</option>
        </select>
        <select
          aria-label="Filter theme"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="all">Semua Theme</option>
          {themeNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Belum ada data pelanggan yang cocok.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const isOpen = expandedId === c.id;
            return (
              <article
                key={c.id}
                className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-[var(--color-ink)]">
                      {c.nama}
                    </h2>
                    <p className="text-[13px] text-[var(--color-muted)]">
                      {c.nomorWhatsApp} · {c.email}
                    </p>
                    <p className="mt-1 text-[13px] text-[var(--color-body)]">
                      Theme: {c.themes.join(", ") || "-"} · {c.orderCount} order
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-[var(--radius-pill)] px-2.5 py-1 text-[12px] font-semibold ${
                        c.purchaseSegment === "sudah_lunas"
                          ? "bg-[var(--color-success-surface)] text-[var(--color-success)]"
                          : "bg-[var(--color-warning-surface)] text-[var(--color-warning)]"
                      }`}
                    >
                      {c.purchaseSegment === "sudah_lunas"
                        ? "Sudah Lunas"
                        : "Belum Bayar"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : c.id)}
                      className="btn-secondary"
                    >
                      {isOpen ? "Tutup Riwayat" : "Riwayat Order"}
                    </button>
                  </div>
                </div>

                {isOpen ? (
                  <ul className="space-y-2 border-t border-[var(--color-hairline)] pt-3">
                    {c.orders.map((o) => (
                      <li
                        key={o.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--color-surface-card)] px-3 py-2 text-[13px]"
                      >
                        <div>
                          <span className="tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--color-ink)]">
                            {o.kodeOrder}
                          </span>{" "}
                          · {o.templateName}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums font-semibold">
                            {formatRupiah(o.totalBayar)}
                          </span>
                          <OrderStatusBadge status={o.statusOrder} />
                          <PaymentStatusBadge status={o.statusPembayaran} />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
