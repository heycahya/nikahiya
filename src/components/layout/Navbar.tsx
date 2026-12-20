"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  NAV_CONTACT_LINK,
  NAV_LINKS,
  SITE_ASSETS,
  SITE_NAME,
} from "@/config/site";
import { MobileNavDrawer } from "./MobileNavDrawer";

export function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-hairline)] bg-[var(--color-canvas)]">
      <div className="container-page flex h-[calc(var(--nav-height)-1px)] items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-start">
          <Link
            href="/"
            aria-label={`${SITE_NAME} - Beranda`}
            className="inline-flex min-h-[44px] shrink-0 items-center px-1"
            onClick={() => setIsDrawerOpen(false)}
          >
            <Image
              src={SITE_ASSETS.logoHorizontalTerracotta}
              alt={SITE_NAME}
              width={116}
              height={35}
              priority
              className="h-8 w-auto"
            />
          </Link>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center justify-center gap-2 md:flex lg:gap-4"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] px-3 font-[family-name:var(--font-display)] text-[14px] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-card)]/70 hover:text-[var(--color-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end md:flex">
          <Link
            href={NAV_CONTACT_LINK.href}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-4 font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-muted-soft)] hover:bg-[var(--color-surface-card)] hover:text-[var(--color-primary)]"
          >
            {NAV_CONTACT_LINK.label}
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 font-[family-name:var(--font-display)] text-[13px] font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-card)] active:bg-[var(--color-surface-strong)] md:hidden"
          aria-expanded={isDrawerOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={
            isDrawerOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
          }
          onClick={() => setIsDrawerOpen((prev) => !prev)}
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
            {isDrawerOpen ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
          <span aria-hidden="true">{isDrawerOpen ? "Tutup" : "Menu"}</span>
        </button>
      </div>

      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </header>
  );
}
