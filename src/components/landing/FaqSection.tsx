"use client";

import { useState } from "react";
import type { FaqItem } from "@/lib/services/landing";

interface FaqSectionProps {
  readonly items: readonly FaqItem[];
}

export function FaqSection({ items }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-y border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-14 md:py-[88px]"
    >
      <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2
            className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
            style={{
              fontSize: "var(--text-display-lg-size)",
              lineHeight: "var(--text-display-lg-leading)",
              letterSpacing: "var(--text-display-lg-tracking)",
            }}
          >
            FAQ
          </h2>
          <div
            aria-hidden="true"
            className="mt-4 h-[2px] w-10 bg-[var(--color-primary)]"
          />
        </div>

        <div className="lg:col-span-8">
          <div className="border-t border-[var(--color-hairline)]">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const triggerId = `faq-trigger-${index}`;

              return (
                <div
                  key={item.pertanyaan}
                  className={`border-b border-[var(--color-hairline)] transition-colors duration-150 ${
                    isOpen ? "bg-[var(--color-canvas)]/70" : ""
                  }`}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-4 px-3 py-4 text-left font-[family-name:var(--font-display)] text-[15px] font-semibold leading-[1.4] text-[var(--color-ink)] transition-colors hover:text-[var(--color-primary)] md:px-4 md:text-[16px]"
                    >
                      <span>{item.pertanyaan}</span>
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                            : "border-[var(--color-hairline)] bg-[var(--color-surface-soft)] text-[var(--color-muted)]"
                        }`}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={`transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    hidden={!isOpen}
                    className="max-w-[65ch] px-3 pb-5 text-[14px] leading-[1.65] text-[var(--color-body)] md:px-4 md:text-[15px]"
                  >
                    {item.jawaban}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
