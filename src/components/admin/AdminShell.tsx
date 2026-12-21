"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOutAdmin } from "@/app/admin/login/actions";
import type { AdminNavBadges } from "@/lib/services/admin-dashboard";

export const ADMIN_MENU_ITEMS = [
  { href: "/admin", label: "Ringkasan", badgeKey: null },
  { href: "/admin/order", label: "Order", badgeKey: null },
  { href: "/admin/pembayaran", label: "Pembayaran", badgeKey: "pendingPayments" },
  { href: "/admin/produk", label: "Produk", badgeKey: null },
  { href: "/admin/promo", label: "Promo / Campaign", badgeKey: null },
  { href: "/admin/pelanggan", label: "Pelanggan", badgeKey: null },
  { href: "/admin/invoice", label: "Invoice", badgeKey: null },
  { href: "/admin/keuangan", label: "Keuangan", badgeKey: null },
  { href: "/admin/testimoni", label: "Testimoni", badgeKey: "pendingTestimonials" },
  { href: "/admin/partner", label: "Media Partner", badgeKey: null },
  { href: "/admin/konten", label: "Konten & Harga", badgeKey: null },
  { href: "/admin/pengaturan", label: "Pengaturan", badgeKey: null },
] as const;

interface AdminShellProps {
  readonly adminEmail: string;
  readonly badges: AdminNavBadges;
  readonly children: ReactNode;
}

export function AdminShell({ adminEmail, badges, children }: AdminShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const navContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--color-hairline)] px-4 py-4">
        <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)]">
          Dashboard Admin
        </p>
        <p className="mt-1 truncate font-[family-name:var(--font-mono)] text-[12px] text-[var(--color-muted)]">
          {adminEmail}
        </p>
      </div>

      <nav aria-label="Menu dashboard admin" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {ADMIN_MENU_ITEMS.map((item) => {
            const active = isActive(item.href);
            const badgeValue =
              item.badgeKey === "pendingPayments"
                ? badges.pendingPayments
                : item.badgeKey === "pendingTestimonials"
                  ? badges.pendingTestimonials
                  : 0;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[var(--radius-md)] px-3 py-2 font-[family-name:var(--font-display)] text-[14px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                      : "text-[var(--color-ink)] hover:bg-[var(--color-surface-card)]"
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {badgeValue > 0 ? (
                    <span
                      className={`tabular-nums inline-flex min-w-[22px] items-center justify-center rounded-[var(--radius-pill)] px-1.5 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-[var(--color-canvas)] text-[var(--color-ink)]"
                          : "bg-[var(--color-warning-surface)] text-[var(--color-warning)]"
                      }`}
                    >
                      {badgeValue}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[var(--color-hairline)] p-3">
        <form action={signOutAdmin}>
          <button type="submit" className="btn-secondary w-full">
            Keluar
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100dvh-64px)] bg-[var(--color-surface-soft)]">
      <div className="flex items-center justify-between border-b border-[var(--color-hairline)] bg-[var(--color-canvas)] px-4 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-label="Buka menu dashboard admin"
          className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
          <span>Menu Admin</span>
        </button>
        <span className="truncate font-[family-name:var(--font-display)] text-[13px] font-semibold text-[var(--color-muted)]">
          {ADMIN_MENU_ITEMS.find((m) => isActive(m.href))?.label ?? "Ringkasan"}
        </span>
      </div>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Dashboard Admin"
        >
          <div className="relative flex w-72 max-w-[85vw] flex-col border-r border-[var(--color-hairline)] bg-[var(--color-canvas)]">
            <div className="flex items-center justify-between border-b border-[var(--color-hairline)] px-4 py-2">
              <span className="font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)]">
                11 Menu
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu dashboard admin"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] text-[var(--color-ink)]"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {navContent(() => setDrawerOpen(false))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup overlay menu"
            className="flex-1 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-[1440px]">
        <aside className="hidden w-[240px] shrink-0 border-r border-[var(--color-hairline)] bg-[var(--color-canvas)] lg:sticky lg:top-0 lg:block lg:h-[calc(100dvh-64px)]">
          {navContent()}
        </aside>
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
