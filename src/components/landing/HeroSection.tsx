"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { buildWhatsAppUrl, SITE_ASSETS } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface HeroSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

const TRUST_ICONS = [
  "schedule",
  "edit",
  "person",
  "task_alt",
  "qr_code_2",
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ copy, whatsappNumber }: HeroSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);
  const trustItems = copy.trustStrip
    .split("·")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <section
      id="beranda"
      className="bg-[var(--color-surface-soft)] py-6 sm:py-8 lg:py-10"
    >
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[24px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 shadow-[var(--shadow-sm)] sm:p-8 lg:rounded-[28px] lg:px-12 lg:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[var(--color-primary-soft)] opacity-70 blur-3xl"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="space-y-5 lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-1.5 font-[family-name:var(--font-display)] text-[12px] font-semibold tracking-[0.01em] text-[var(--color-ink)]">
                <MaterialIcon
                  name="verified"
                  filled
                  className="text-[16px] text-[var(--color-primary)]"
                />
                <span>{copy.heroBadge}</span>
              </span>

              <h1
                className="max-w-[16ch] font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{
                  fontSize: "var(--text-display-xl-size)",
                  lineHeight: "var(--text-display-xl-leading)",
                  letterSpacing: "var(--text-display-xl-tracking)",
                }}
              >
                {copy.heroTitle}
              </h1>

              <p
                className="max-w-[50ch] text-[var(--color-body)]"
                style={{
                  fontSize: "var(--text-body-md-size)",
                  lineHeight: "var(--text-body-md-leading)",
                }}
              >
                {copy.heroSubtitle}
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
                <a href="#produk" className="btn-primary w-full sm:w-auto">
                  <span>Lihat Tema</span>
                  <MaterialIcon name="arrow_downward" className="text-[18px]" />
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full sm:w-auto"
                >
                  <MaterialIcon
                    name="chat"
                    className="text-[18px] text-[var(--color-primary)]"
                  />
                  <span>Konsultasi WA</span>
                  <span className="sr-only"> (membuka tab baru)</span>
                </a>
              </div>

              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-[var(--color-hairline-soft)] pt-5">
                {trustItems.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-muted)]"
                  >
                    <MaterialIcon
                      name={TRUST_ICONS[idx % TRUST_ICONS.length] ?? "check_circle"}
                      className="text-[16px] text-[var(--color-primary)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={false}
              animate={{ y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="relative flex justify-center lg:col-span-5 lg:justify-end"
            >
              <div className="relative flex w-full max-w-[300px] justify-center rounded-[24px] bg-[var(--color-surface-soft)] px-6 py-5 sm:max-w-[320px] lg:max-w-[340px]">
                <Image
                  src={SITE_ASSETS.heroMockupAzure}
                  alt="Tampilan asli undangan digital Azure Modern untuk tamu Nadia Putri"
                  width={840}
                  height={1660}
                  sizes="(min-width: 1024px) 242px, (min-width: 640px) 228px, 210px"
                  priority
                  className="h-auto w-full max-w-[210px] sm:max-w-[228px] lg:max-w-[242px]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
