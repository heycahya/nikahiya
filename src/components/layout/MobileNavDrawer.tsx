"use client";

import Link from "next/link";
import { useEffect } from "react";
import { NAV_CONTACT_LINK, NAV_LINKS } from "@/config/site";

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALL_MOBILE_ITEMS = [...NAV_LINKS, NAV_CONTACT_LINK] as const;

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      id="mobile-nav-drawer"
      className="border-t border-[var(--color-hairline)] bg-[var(--color-surface-soft)] shadow-[var(--shadow-ambient)] md:hidden"
    >
      <nav aria-label="Menu navigasi mobile" className="container-page py-3">
        <ul className="flex flex-col gap-1">
          {ALL_MOBILE_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onClose}
                className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 font-[family-name:var(--font-display)] text-[15px] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-card)] active:bg-[var(--color-surface-strong)]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
