import { buildWhatsAppUrl } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface HeroSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

export function HeroSection({ copy, whatsappNumber }: HeroSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section id="beranda" className="bg-[var(--color-canvas)] py-12 md:py-20">
      <div className="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)]">
            {copy.heroBadge}
          </span>

          <h1
            className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
            style={{
              fontSize: "var(--text-display-xl-size)",
              lineHeight: "var(--text-display-xl-leading)",
              letterSpacing: "var(--text-display-xl-tracking)",
            }}
          >
            {copy.heroTitle}
          </h1>

          <p
            className="max-w-xl text-[var(--color-body)]"
            style={{
              fontSize: "var(--text-body-md-size)",
              lineHeight: "var(--text-body-md-leading)",
            }}
          >
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#produk" className="btn-primary w-full sm:w-auto">
              Lihat Tema
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full sm:w-auto"
            >
              Konsultasi WA
            </a>
          </div>

          <p className="text-[13px] font-medium leading-relaxed text-[var(--color-muted)]">
            {copy.trustStrip}
          </p>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div
            aria-label="Preview layar cover undangan digital tema Azure Modern untuk pasangan Anin dan Raka"
            className="w-full max-w-[260px] rounded-[var(--radius-frame)] border-[6px] border-[var(--color-surface-dark-elevated)] bg-[var(--color-surface-dark)] p-2 shadow-[var(--shadow-ambient)] sm:max-w-[280px] lg:max-w-[300px]"
          >
            <div className="flex aspect-[390/844] flex-col justify-between overflow-hidden rounded-[20px] bg-gradient-to-b from-[#16365C] via-[#1E4976] to-[#0F2742] px-6 py-8 text-center text-[#F8FAFC]">
              <div className="space-y-2 pt-4">
                <div className="mx-auto h-1 w-12 rounded-full bg-white/25" />
                <p className="pt-4 font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#CBD9EA]">
                  The Wedding Of
                </p>
              </div>

              <div className="space-y-4">
                <div className="mx-auto h-px w-10 bg-[#E6BFA9]/70" />
                <p className="font-[family-name:var(--font-display)] text-[32px] font-bold leading-[1.1] tracking-[-0.02em] text-white">
                  Anin
                  <span className="my-1 block text-[18px] font-medium text-[#E6BFA9]">
                    &amp;
                  </span>
                  Raka
                </p>
                <p className="text-[12px] tracking-[0.04em] text-[#D7E4F2]">
                  Sabtu, 20 Februari 2027
                </p>
                <div className="mx-auto h-px w-10 bg-[#E6BFA9]/70" />
              </div>

              <div className="space-y-3 rounded-[var(--radius-lg)] border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#D7E4F2]">
                  Kepada Yth.
                </p>
                <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-white">
                  Nadia Putri
                </p>
                <span className="inline-flex items-center justify-center rounded-[var(--radius-pill)] bg-[#F6EDD9] px-4 py-2 font-[family-name:var(--font-display)] text-[11px] font-semibold text-[#2B140E]">
                  Buka Undangan
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
