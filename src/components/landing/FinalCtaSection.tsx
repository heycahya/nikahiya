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
    <section className="bg-[var(--color-canvas)] pb-14 pt-6 md:pb-[88px] md:pt-8">
      <div className="container-page">
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-primary)] px-6 py-10 text-center text-[var(--color-on-primary)] md:px-12 md:py-14">
          <h2
            className="font-[family-name:var(--font-display)] font-bold text-[var(--color-on-primary)]"
            style={{
              fontSize: "var(--text-display-lg-size)",
              lineHeight: "var(--text-display-lg-leading)",
              letterSpacing: "var(--text-display-lg-tracking)",
            }}
          >
            {copy.ctaEndTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-[1.6] text-[var(--color-on-dark)] md:text-[16px]">
            {copy.ctaEndSubtitle}
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <a
              href="#produk"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-canvas)] px-5 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-soft)]"
            >
              Beli Sekarang
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-accent-clay)] bg-[var(--color-surface-dark-elevated)] px-5 py-3 font-[family-name:var(--font-display)] text-[14px] font-semibold leading-none text-[var(--color-on-dark)] transition-colors hover:bg-[var(--color-surface-dark)]"
            >
              Konsultasi WA
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
