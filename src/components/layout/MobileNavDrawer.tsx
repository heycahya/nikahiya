"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { NAV_CONTACT_LINK, NAV_LINKS } from "@/config/site";

interface MobileNavDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: (restoreFocus?: boolean) => void;
}

const MOBILE_ITEMS = [...NAV_LINKS, NAV_CONTACT_LINK] as const;

const MOBILE_ICONS: Record<string, string> = {
  "/#beranda": "home",
  "/#produk": "style",
  "/#cara-order": "route",
  "/#faq": "help",
  "/#footer": "mail",
};

export function MobileNavDrawer({ isOpen, onClose }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <motion.div
      id="mobile-nav-drawer"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-[var(--color-hairline)] bg-[var(--color-canvas)] shadow-[var(--shadow-md)] md:hidden"
    >
      <nav aria-label="Menu navigasi mobile" className="container-page py-3">
        <ul className="flex flex-col gap-1">
          {MOBILE_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => onClose(false)}
                className="flex min-h-[44px] items-center gap-3 rounded-[var(--radius-md)] px-3 font-[family-name:var(--font-display)] text-[15px] font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-primary)] active:bg-[var(--color-surface-card)]"
              >
                <MaterialIcon
                  name={MOBILE_ICONS[item.href] ?? "chevron_right"}
                  className="text-[19px] text-[var(--color-muted)]"
                />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </motion.div>
  );
}
