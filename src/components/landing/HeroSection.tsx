import { buildWhatsAppUrl } from "@/config/site";
import type { LandingCopy } from "@/lib/services/landing";

interface HeroSectionProps {
  readonly copy: LandingCopy;
  readonly whatsappNumber: string;
}

export function HeroSection({ copy, whatsappNumber }: HeroSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);
  const trustItems = copy.trustStrip
    .split("·")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <section
      id="beranda"
      className="bg-[var(--color-canvas)] py-8 sm:py-10 lg:py-14"
    >
      <div className="container-page grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-5 lg:col-span-7 lg:space-y-6">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-1.5 font-[family-name:var(--font-display)] text-[12px] font-semibold tracking-[0.02em] text-[var(--color-ink)]">
            <span
              aria-hidden="true"
              className="h-3 w-[2px] rounded-full bg-[var(--color-primary)]"
            />
            {copy.heroBadge}
          </span>

          <h1
            className="max-w-[16ch] font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
            style={{
              fontSize: "var(--text-display-xl-size)",
              lineHeight: "var(--text-display-xl-leading)",
              letterSpacing: "var(--text-display-xl-tracking)",
            }}
          >
            {copy.heroTitle}
          </h1>

          <p
            className="max-w-[54ch] text-[var(--color-body)]"
            style={{
              fontSize: "var(--text-body-md-size)",
              lineHeight: "var(--text-body-md-leading)",
            }}
          >
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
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

          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-[var(--color-hairline)] pt-5 text-[13px] font-medium leading-[1.45] text-[var(--color-muted)]">
            {trustItems.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2.5">
                <span>{item}</span>
                {idx < trustItems.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="text-[var(--color-muted-soft)]"
                  >
                    ·
                  </span>
                ) : null}
              </span>
            ))}
          </p>
        </div>

        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="flex w-full max-w-[360px] items-center justify-center rounded-[24px] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-6 py-7 sm:px-9 sm:py-8 lg:max-w-[400px]">
            <div
              aria-label="Preview layar cover undangan digital tema Azure Modern untuk pasangan Anin dan Raka"
              className="w-full max-w-[238px] rounded-[var(--radius-frame)] border-[5px] border-[var(--color-surface-dark-elevated)] bg-[var(--color-surface-dark)] p-1.5 shadow-[var(--shadow-ambient)] sm:max-w-[254px] lg:max-w-[264px]"
            >
              <div className="relative flex aspect-[390/844] flex-col justify-between overflow-hidden rounded-[21px] bg-gradient-to-b from-[#10263F] via-[#17385B] to-[#0B1B2E] px-5 py-6 text-center text-[#F8FAFC]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-t-[110px] rounded-b-[14px] border border-[#E6BFA9]/25"
                />

                <div className="relative z-10 space-y-2.5 pt-1">
                  <div className="mx-auto h-1.5 w-14 rounded-full bg-[#091524]/80 ring-1 ring-white/10" />
                  <p className="pt-3 font-[family-name:var(--font-display)] text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#CBD9EA]">
                    The Wedding Of
                  </p>
                </div>

                <div className="relative z-10 space-y-3.5 px-1">
                  <div className="mx-auto flex items-center justify-center gap-2">
                    <span className="h-px w-6 bg-[#E6BFA9]/55" />
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#E6BFA9]/80" />
                    <span className="h-px w-6 bg-[#E6BFA9]/55" />
                  </div>
                  <p className="font-[family-name:var(--font-display)] text-[31px] font-bold leading-[1.06] tracking-[-0.025em] text-white">
                    Anin
                    <span className="my-1 block text-[16px] font-medium text-[#E6BFA9]">
                      &amp;
                    </span>
                    Raka
                  </p>
                  <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.04em] text-[#D7E4F2]">
                    Sabtu, 20 Februari 2027
                  </p>
                  <div className="mx-auto h-px w-10 bg-[#E6BFA9]/55" />
                </div>

                <div className="relative z-10 space-y-2.5 rounded-[var(--radius-lg)] border border-[#E6BFA9]/25 bg-[#0A1829]/80 px-4 py-3.5">
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#CBD9EA]">
                    Kepada Yth.
                  </p>
                  <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-white">
                    Nadia Putri
                  </p>
                  <span className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-[#F6EDD9] px-4 py-2 font-[family-name:var(--font-display)] text-[11px] font-semibold text-[#2B140E]">
                    Buka Undangan
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
