"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  NAV_CONTACT_LINK,
  NAV_LINKS,
  SITE_ASSETS,
  SITE_NAME,
} from "@/config/site";
import { MobileNavDrawer } from "./MobileNavDrawer";

export function Navbar() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  const handleDrawerClose = useCallback((restoreFocus = false) => {
    setIsDrawerOpen(false);
    if (restoreFocus) {
      toggleButtonRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsDrawerOpen(false);
      }
    };
    if (mq.matches) {
      setIsDrawerOpen(false);
    }
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[var(--color-hairline)] transition-[background-color,box-shadow] duration-200 ${
        isScrolled
          ? "bg-[var(--color-canvas)]/95 shadow-[var(--shadow-sm)] backdrop-blur-md"
          : "bg-[var(--color-canvas)]"
      }`}
    >
      <div className="container-page flex h-[calc(var(--nav-height)-1px)] items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center justify-start">
          <Link
            href="/"
            aria-label={`${SITE_NAME} - Beranda`}
            className="inline-flex min-h-[44px] shrink-0 items-center px-1"
            onClick={() => handleDrawerClose(false)}
          >
            <Image
              src={SITE_ASSETS.logoHorizontalTerracotta}
              alt={SITE_NAME}
              width={110}
              height={33}
              className="h-8 w-auto"
            />
          </Link>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center justify-center gap-1 md:flex lg:gap-3"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] px-3.5 font-[family-name:var(--font-display)] text-[14px] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-end md:flex">
          <Link
            href={NAV_CONTACT_LINK.href}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[#8C857D] bg-[var(--color-canvas)] px-4 font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)]"
          >
            <MaterialIcon name="mail" className="text-[17px]" />
            <span>{NAV_CONTACT_LINK.label}</span>
          </Link>
        </div>

        <button
          ref={toggleButtonRef}
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[#8C857D] bg-[var(--color-surface-soft)] px-3 font-[family-name:var(--font-display)] text-[13px] font-semibold text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-card)] active:bg-[var(--color-surface-strong)] md:hidden"
          aria-expanded={isDrawerOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={
            isDrawerOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
          }
          onClick={() => setIsDrawerOpen((prev) => !prev)}
        >
          <MaterialIcon
            name={isDrawerOpen ? "close" : "menu"}
            className="text-[18px]"
          />
          <span aria-hidden="true">{isDrawerOpen ? "Tutup" : "Menu"}</span>
        </button>
      </div>

      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
      />
    </header>
  );
}
