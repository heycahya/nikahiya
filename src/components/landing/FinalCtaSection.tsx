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
    <section className="bg-[var(--color-canvas)] py-14 md:py-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-[var(--color-primary)] px-6 py-11 text-center text-[var(--color-on-primary)] sm:px-10 md:px-14 md:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[var(--radius-lg)] border border-[var(--color-on-dark)]/15"
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 240 240"
            fill="none"
            className="pointer-events-none absolute -bottom-16 left-1/2 h-56 w-56 -translate-x-1/2 text-[var(--color-on-dark)] opacity-[0.07]"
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
              className="mx-auto max-w-[18ch] font-[family-name:var(--font-display)] font-bold text-[var(--color-on-primary)]"
              style={{
                fontSize: "var(--text-display-lg-size)",
                lineHeight: "var(--text-display-lg-leading)",
                letterSpacing: "var(--text-display-lg-tracking)",
              }}
            >
              {copy.ctaEndTitle}
            </h2>
            <p className="mx-auto mt-3.5 max-w-[48ch] text-[15px] leading-[1.6] text-[var(--color-on-dark)] md:text-[16px]">
              {copy.ctaEndSubtitle}
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#produk"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-canvas)] px-6 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-soft)] active:translate-y-px"
              >
                Beli Sekarang
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-on-dark)]/45 bg-[var(--color-primary-active)] px-6 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-[var(--color-on-primary)] transition-colors hover:border-[var(--color-on-dark)]/70 hover:bg-[var(--color-surface-dark)] active:translate-y-px"
              >
                Konsultasi WA
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
