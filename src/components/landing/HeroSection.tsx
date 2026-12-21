"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { buildWhatsAppUrl, SITE_ASSETS } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface HeroSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ copy, whatsappNumber }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const brideY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const groomY = useTransform(scrollYProgress, [0, 1], [0, 20]);

  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section
      ref={sectionRef}
      id="beranda"
      className="hero-stage relative flex items-center overflow-x-clip border-b border-[var(--color-hairline)] bg-[radial-gradient(ellipse_68%_78%_at_76%_50%,rgba(253,237,220,0.58)_0%,rgba(250,247,242,0.45)_50%,#ffffff_100%)]"
    >
      <div className="container-page relative z-10 py-10 sm:py-12 md:py-10 lg:py-14">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
          <motion.div
            initial={{ y: 18 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="flex flex-col items-start md:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-accent-clay)] bg-[var(--color-primary-soft)] px-4 py-1.5 font-[family-name:var(--font-display)] text-[13px] font-semibold text-[var(--color-primary)]">
              <MaterialIcon name="verified" filled className="text-[16px]" />
              <span>{copy.heroBadge}</span>
            </span>

            <h1
              className="mt-5 max-w-[18ch] font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
              style={{
                fontSize: "clamp(1.85rem, 3.6vw, 3.05rem)",
                lineHeight: "1.12",
                letterSpacing: "-0.025em",
              }}
            >
              {copy.heroTitle}
            </h1>

            <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.68] text-[var(--color-body)] md:text-[17px]">
              {copy.heroSubtitle}
            </p>

            <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <motion.a
                href="#produk"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-7 font-[family-name:var(--font-display)] text-[15px] font-semibold text-white shadow-[0_14px_28px_-10px_rgba(163,56,30,0.46)] transition-colors hover:bg-[var(--color-primary-active)] sm:w-auto"
              >
                <span>Lihat Tema</span>
                <MaterialIcon name="arrow_downward" className="text-[18px]" />
              </motion.a>
              <motion.a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border border-[#8C857D] bg-white px-7 font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-soft)] sm:w-auto"
              >
                <MaterialIcon
                  name="chat"
                  className="text-[18px] text-[var(--color-primary)]"
                />
                <span>Konsultasi WA</span>
                <span className="sr-only"> (membuka tab baru)</span>
              </motion.a>
            </div>
          </motion.div>

          <div className="relative flex items-center justify-center md:col-span-6 md:justify-end">
            <div className="relative grid w-full max-w-[500px] grid-cols-2 items-center gap-3.5 sm:gap-5">
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -6, 0], rotate: [0, 8, 0] }}
                transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -left-3 bottom-16 z-20 hidden h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)] shadow-[var(--shadow-sm)] sm:inline-flex"
              >
                <MaterialIcon name="verified" filled className="text-[20px]" />
              </motion.span>

              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 6, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -right-2 top-14 z-20 hidden h-11 w-11 items-center justify-center rounded-full bg-[#E5EFE8] text-[#2E6F40] shadow-[var(--shadow-sm)] sm:inline-flex"
              >
                <MaterialIcon name="task_alt" className="text-[21px]" />
              </motion.span>

              <motion.div style={{ y: brideY }} className="flex flex-col gap-3 sm:gap-3.5">
                <div className="inline-flex items-center gap-1.5 self-start whitespace-nowrap rounded-full border border-[var(--color-hairline)] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-sm)] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13px]">
                  <MaterialIcon
                    name="schedule"
                    className="text-[15px] text-[var(--color-primary)] sm:text-[17px]"
                  />
                  <span>Jadi 2×24 jam</span>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-[#F2DFCA] bg-[#FDEDDC] shadow-[var(--shadow-md)]"
                >
                  <Image
                    src={SITE_ASSETS.heroCoupleBride}
                    alt="Ilustrasi 3D mempelai wanita Nikahiya"
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 768px) 21vw, 44vw"
                    priority
                    unoptimized
                    className="object-cover object-[50%_28%]"
                  />
                </motion.div>

                <div className="inline-flex items-center gap-1.5 self-end whitespace-nowrap rounded-full border border-[var(--color-hairline)] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-sm)] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13px]">
                  <MaterialIcon
                    name="waving_hand"
                    className="text-[15px] text-[var(--color-primary)] sm:text-[17px]"
                  />
                  <span>Nama tamu personal</span>
                </div>
              </motion.div>

              <motion.div
                style={{ y: groomY }}
                className="flex flex-col gap-3 pt-4 sm:gap-3.5 sm:pt-8"
              >
                <div className="inline-flex items-center gap-1.5 self-start whitespace-nowrap rounded-full border border-[var(--color-hairline)] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-sm)] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13px]">
                  <MaterialIcon
                    name="link"
                    className="text-[15px] text-[var(--color-primary)] sm:text-[17px]"
                  />
                  <span>RSVP real-time</span>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-[#F2DFCA] bg-[#FFEEE2] shadow-[var(--shadow-md)]"
                >
                  <Image
                    src={SITE_ASSETS.heroCoupleGroom}
                    alt="Ilustrasi 3D mempelai pria Nikahiya"
                    fill
                    sizes="(min-width: 1024px) 240px, (min-width: 768px) 21vw, 44vw"
                    priority
                    unoptimized
                    className="object-cover object-[50%_28%]"
                  />
                </motion.div>

                <div className="inline-flex items-center gap-1.5 self-end whitespace-nowrap rounded-full border border-[var(--color-hairline)] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[var(--color-ink)] shadow-[var(--shadow-sm)] sm:gap-2 sm:px-4 sm:py-2 sm:text-[13px]">
                  <MaterialIcon
                    name="edit"
                    className="text-[15px] text-[var(--color-primary)] sm:text-[17px]"
                  />
                  <span>Revisi maks. 2×</span>
                </div>
              </motion.div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-[42%] h-3.5 w-3.5 rounded-full bg-[var(--color-accent-clay)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[46%] top-2 h-2.5 w-2.5 rounded-full bg-[#C7D9CE]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
