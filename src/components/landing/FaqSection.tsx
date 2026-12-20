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
      className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        <div className="mx-auto max-w-[780px]">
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

          <div className="mt-6 border-t border-[var(--color-hairline-soft)]">
            {items.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const triggerId = `faq-trigger-${index}`;

              return (
                <div
                  key={item.pertanyaan}
                  className="border-b border-[var(--color-hairline-soft)]"
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 py-4 text-left font-[family-name:var(--font-display)] text-[15px] font-semibold leading-[1.4] text-[var(--color-ink)] transition-colors hover:text-[var(--color-primary)] md:text-[16px]"
                    >
                      <span>{item.pertanyaan}</span>
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--color-muted)] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    hidden={!isOpen}
                    className="pb-5 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]"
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
