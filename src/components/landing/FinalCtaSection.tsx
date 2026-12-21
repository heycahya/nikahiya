"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { buildWhatsAppUrl, SITE_ASSETS } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface FinalCtaSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function FinalCtaSection({
  copy,
  whatsappNumber,
}: FinalCtaSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section className="bg-[var(--color-canvas)] py-16 md:py-24">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: EASE }}
          className="relative overflow-hidden rounded-[28px] border border-[#F0DCC9] bg-[#FEECDE] shadow-[var(--shadow-lg)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/45 blur-3xl"
          />

          <div className="grid grid-cols-1 items-end md:grid-cols-12 md:items-stretch">
            <div className="order-2 flex items-end justify-center px-3 pt-4 md:order-1 md:col-span-6 md:px-4 md:pt-8 lg:px-8">
              <div className="relative w-full max-w-[490px]">
                <Image
                  src={SITE_ASSETS.ctaCouple3d}
                  alt="Ilustrasi 3D pasangan pengantin Nikahiya melambai dan menunjuk"
                  width={1672}
                  height={1280}
                  sizes="(min-width: 1024px) 490px, (min-width: 768px) 46vw, 92vw"
                  unoptimized
                  className="block h-auto w-full object-contain object-bottom"
                />
              </div>
            </div>

            <div className="relative z-10 order-1 flex flex-col items-center justify-center px-6 pt-10 text-center sm:px-10 md:order-2 md:col-span-6 md:items-start md:py-14 md:pl-4 md:pr-12 md:text-left lg:py-16 lg:pr-16">
              <Image
                src={SITE_ASSETS.logoHorizontalTerracotta}
                alt="Nikahiya.id"
                width={118}
                height={36}
                className="h-8 w-auto"
              />

              <h2
                className="mt-5 max-w-[14ch] font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{
                  fontSize: "clamp(1.9rem, 3.4vw, 2.65rem)",
                  lineHeight: "1.1",
                  letterSpacing: "-0.025em",
                }}
              >
                {copy.ctaEndTitle}
              </h2>

              <p className="mt-3.5 max-w-[38ch] text-[16px] leading-[1.65] text-[var(--color-body)]">
                Wujudkan undangan digital yang hangat dan rapi untuk setiap tamu
                yang hadir di hari bahagiamu.
              </p>

              <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap md:justify-start">
                <motion.a
                  href="#produk"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-7 font-[family-name:var(--font-display)] text-[15px] font-semibold text-white shadow-[0_14px_26px_-10px_rgba(163,56,30,0.44)] transition-colors hover:bg-[var(--color-primary-active)] sm:w-auto"
                >
                  <span>Pilih Tema Sekarang</span>
                  <MaterialIcon name="arrow_forward" className="text-[18px]" />
                </motion.a>
                <motion.a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#8C857D] bg-white/90 px-7 font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:bg-white sm:w-auto"
                >
                  <MaterialIcon
                    name="chat"
                    className="text-[18px] text-[var(--color-primary)]"
                  />
                  <span>Konsultasi WA</span>
                  <span className="sr-only"> (membuka tab baru)</span>
                </motion.a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
