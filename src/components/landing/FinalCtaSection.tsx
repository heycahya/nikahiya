import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { buildWhatsAppUrl } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface FinalCtaSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

export function FinalCtaSection({
  copy,
  whatsappNumber,
}: FinalCtaSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section className="bg-[var(--color-canvas)] py-14 md:py-24">
      <div className="container-page">
        <RevealSection>
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#A3381E] via-[#942F18] to-[#772411] px-6 py-12 text-center text-[var(--color-on-primary)] shadow-[var(--shadow-lg)] sm:px-10 md:rounded-[28px] md:px-14 md:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[18px] border border-white/15 md:rounded-[20px]"
            />

            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              fill="none"
              className="pointer-events-none absolute -bottom-16 left-1/2 h-56 w-56 -translate-x-1/2 text-white opacity-[0.08]"
            >
              <path
                d="M36 220V116C36 62 73.6 20 120 20C166.4 20 204 62 204 116V220"
                stroke="currentColor"
                strokeWidth="8"
              />
              <path
                d="M64 220V122C64 84 89.1 54 120 54C150.9 54 176 84 176 122V220"
                stroke="currentColor"
                strokeWidth="4"
              />
            </svg>

            <div className="relative z-10">
              <h2
                className="mx-auto max-w-[18ch] font-[family-name:var(--font-display)] font-bold text-white"
                style={{
                  fontSize: "var(--text-display-lg-size)",
                  lineHeight: "var(--text-display-lg-leading)",
                  letterSpacing: "var(--text-display-lg-tracking)",
                }}
              >
                {copy.ctaEndTitle}
              </h2>
              <p className="mx-auto mt-3.5 max-w-[46ch] text-[15px] leading-[1.6] text-white/90 md:text-[16px]">
                {copy.ctaEndSubtitle}
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="#produk"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-white px-6 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-[var(--color-ink)] shadow-[var(--shadow-sm)] transition-all hover:bg-[var(--color-surface-soft)] active:scale-[0.985] focus-visible:outline-white focus-visible:shadow-[0_0_0_4px_rgba(255,255,255,0.28)]"
                >
                  <span>Beli Sekarang</span>
                  <MaterialIcon name="arrow_upward" className="text-[17px]" />
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-white/75 bg-[#5F1C0D]/80 px-6 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-white backdrop-blur-xs transition-all hover:border-white hover:bg-[#4B150A] active:scale-[0.985] focus-visible:outline-white focus-visible:shadow-[0_0_0_4px_rgba(255,255,255,0.28)]"
                >
                  <MaterialIcon name="chat" className="text-[17px]" />
                  <span>Konsultasi WA</span>
                  <span className="sr-only"> (membuka tab baru)</span>
                </a>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
