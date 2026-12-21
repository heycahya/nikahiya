"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import type { FaqItem } from "@/lib/services/landing";

interface FaqSectionProps {
  readonly items: readonly FaqItem[];
}

export function FaqSection({ items }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-[var(--color-hairline)] bg-gradient-to-b from-[var(--color-surface-peach)]/45 to-[var(--color-surface-soft)] py-14 md:py-24"
    >
      <div className="container-page">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <RevealSection>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]">
                <MaterialIcon name="help" className="text-[22px]" />
              </span>
              <h2
                className="mt-4 font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{
                  fontSize: "var(--text-display-lg-size)",
                  lineHeight: "var(--text-display-lg-leading)",
                  letterSpacing: "var(--text-display-lg-tracking)",
                }}
              >
                FAQ
              </h2>
              <p className="mt-2.5 max-w-[34ch] text-[15px] leading-[1.6] text-[var(--color-muted)]">
                Pertanyaan yang paling sering ditanyakan sebelum pesan.
              </p>
            </RevealSection>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const triggerId = `faq-trigger-${index}`;

              return (
                <div
                  key={`${index}-${item.pertanyaan}`}
                  className={`rounded-[var(--radius-lg)] border bg-[var(--color-canvas)] transition-all duration-200 ${
                    isOpen
                      ? "border-[var(--color-primary)]/40 shadow-[var(--shadow-sm)]"
                      : "border-[var(--color-hairline)] shadow-[var(--shadow-xs)] hover:border-[var(--color-muted-soft)]"
                  }`}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? panelId : undefined}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-[family-name:var(--font-display)] text-[15px] font-semibold leading-[1.4] text-[var(--color-ink)] transition-colors hover:text-[var(--color-primary)] md:px-6 md:text-[16px]"
                    >
                      <span>{item.pertanyaan}</span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                          isOpen
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)] rotate-180"
                            : "border-[var(--color-hairline)] bg-[var(--color-surface-soft)] text-[var(--color-muted)]"
                        }`}
                      >
                        <MaterialIcon
                          name="expand_more"
                          className="text-[20px]"
                        />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key={panelId}
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[var(--color-hairline-soft)] px-5 pb-5 pt-3.5 text-[14px] leading-[1.65] text-[var(--color-body)] md:px-6 md:text-[15px]">
                          {item.jawaban}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
