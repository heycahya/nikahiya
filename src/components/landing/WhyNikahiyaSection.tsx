"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { formatRupiah } from "@/lib/domain/pricing";

interface WhyNikahiyaSectionProps {
  readonly hargaNormal: number;
}

export function WhyNikahiyaSection({ hargaNormal }: WhyNikahiyaSectionProps) {
  const formattedPrice = formatRupiah(hargaNormal);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const reasons = [
    {
      number: "01",
      icon: "design_services",
      title: "Dirangkai khusus untuk kalian",
      description:
        "Setiap undangan disusun per order sesuai cerita dan detail acaramu, bukan template massal yang tinggal ganti nama.",
    },
    {
      number: "02",
      icon: "waving_hand",
      title: "Tamu disapa dengan namanya",
      description:
        "Nama tamu muncul langsung di halaman sampul sejak link dibuka. Kesan pertama terasa lebih hangat dan personal.",
    },
    {
      number: "03",
      icon: "link",
      title: "Semua informasi di satu link",
      description:
        "RSVP real-time, galeri foto, musik, peta lokasi, hitung mundur, hingga love story tersimpan rapi dalam satu tautan.",
    },
    {
      number: "04",
      icon: "receipt_long",
      title: "Harga dan aturan jelas sejak awal",
      description: `Satu harga ${formattedPrice}, bayar lunas via QRIS. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x.`,
    },
  ] as const;

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slides = track.querySelectorAll<HTMLElement>("[data-why-slide]");
    const target = slides[index];
    if (!target) return;
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const delta =
      target.getBoundingClientRect().left -
      track.getBoundingClientRect().left -
      padLeft;
    track.scrollTo({ left: track.scrollLeft + delta, behavior: "smooth" });
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const slides = Array.from(
          track.querySelectorAll<HTMLElement>("[data-why-slide]"),
        );
        if (slides.length === 0) return;
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 4) {
          setActiveIndex(0);
          return;
        }
        if (track.scrollLeft >= maxScroll - 12) {
          setActiveIndex(slides.length - 1);
          return;
        }
        const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        const anchorX = track.getBoundingClientRect().left + padLeft;
        let closestIndex = 0;
        let closestDist = Infinity;
        slides.forEach((slide, idx) => {
          const dist = Math.abs(slide.getBoundingClientRect().left - anchorX);
          if (dist < closestDist) {
            closestDist = dist;
            closestIndex = idx;
          }
        });
        setActiveIndex(closestIndex);
      });
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <section className="overflow-x-clip bg-[var(--color-canvas)] py-14 md:py-22">
      <div className="container-page">
        <div className="flex items-end justify-between gap-4">
          <RevealSection className="max-w-xl">
            <h2
              className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
              style={{
                fontSize: "var(--text-display-lg-size)",
                lineHeight: "var(--text-display-lg-leading)",
                letterSpacing: "var(--text-display-lg-tracking)",
              }}
            >
              Kenapa Nikahiya
            </h2>
          </RevealSection>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label="Slide sebelumnya"
              onClick={() => scrollToSlide(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-hairline)] bg-[var(--color-canvas)] text-[var(--color-ink)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-40 disabled:hover:border-[var(--color-hairline)] disabled:hover:text-[var(--color-ink)]"
            >
              <MaterialIcon name="chevron_left" className="text-[20px]" />
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              onClick={() =>
                scrollToSlide(Math.min(reasons.length - 1, activeIndex + 1))
              }
              disabled={activeIndex === reasons.length - 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-hairline)] bg-[var(--color-canvas)] text-[var(--color-ink)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-40 disabled:hover:border-[var(--color-hairline)] disabled:hover:text-[var(--color-ink)]"
            >
              <MaterialIcon name="chevron_right" className="text-[20px]" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:gap-5 sm:scroll-px-0 sm:px-0 lg:mt-10"
        >
          {reasons.map((item) => (
            <article
              key={item.number}
              data-why-slide=""
              className="flex w-[84%] shrink-0 snap-start flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent-clay)] hover:shadow-[var(--shadow-md)] sm:w-[46%] md:w-[42%] lg:w-[360px] md:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <MaterialIcon name={item.icon} className="text-[22px]" />
                </span>
                <span className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-muted-soft)]">
                  {item.number}
                </span>
              </div>

              <h3 className="mt-5 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[18px]">
                {item.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div
          role="tablist"
          aria-label="Navigasi slide Kenapa Nikahiya"
          className="mt-6 flex items-center justify-center gap-2"
        >
          {reasons.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.number}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Keunggulan ${item.number}: ${item.title}`}
                onClick={() => scrollToSlide(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-8 bg-[var(--color-primary)]"
                    : "w-2.5 bg-[var(--color-hairline)] hover:bg-[var(--color-accent-clay)]"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
