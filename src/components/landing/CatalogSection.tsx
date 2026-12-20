import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { RevealSection } from "@/components/ui/RevealSection";
import { formatRupiah } from "@/lib/domain/pricing";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";
import { CatalogGrid } from "./CatalogGrid";

interface CatalogSectionProps {
  readonly templates: readonly CatalogTemplateItem[];
  readonly hargaNormal: number;
  readonly activeCampaign: ActivePublicCampaign | null;
}

const GUARANTEES = [
  { icon: "qr_code_2", label: "Bayar lunas via QRIS" },
  { icon: "schedule", label: "Jadi 2x24 jam setelah data lengkap" },
  { icon: "edit", label: "Revisi maksimal 2x" },
  { icon: "event_available", label: "Link aktif 1 tahun sejak hari H" },
] as const;

export function CatalogSection({
  templates,
  hargaNormal,
  activeCampaign,
}: CatalogSectionProps) {
  const formattedPrice = formatRupiah(hargaNormal);
  const isSingleLaunch = templates.length === 1;

  const campaignBanner = activeCampaign ? (
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-accent-clay)] bg-[var(--color-primary-soft)] px-4 py-3 text-[14px] text-[var(--color-ink)]">
      <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-primary)]">
        {activeCampaign.labelDiskon}
      </span>
      <span className="font-semibold">{activeCampaign.namaCampaign}</span>
      {activeCampaign.kode ? (
        <span className="rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[13px] font-medium">
          {activeCampaign.kode}
        </span>
      ) : null}
    </div>
  ) : null;

  const priceSummaryCard = (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5 shadow-[var(--shadow-xs)] sm:p-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {GUARANTEES.map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <MaterialIcon name={item.icon} className="text-[17px]" />
            </span>
            <span className="text-[13.5px] font-medium leading-snug text-[var(--color-ink)]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 border-t border-[var(--color-hairline-soft)] pt-4 text-[13.5px] leading-[1.6] text-[var(--color-muted)]">
        {formattedPrice}. Bayar lunas via QRIS sebelum pengerjaan dimulai.
        Revisi maksimal 2x, selesai 2x24 jam setelah data lengkap. Link undangan
        aktif 1 tahun sejak tanggal acara.
      </p>
    </div>
  );

  return (
    <section
      id="produk"
      className="border-y border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-14 md:py-24"
    >
      <div className="container-page">
        {isSingleLaunch ? (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6">
            <RevealSection className="flex flex-col lg:col-span-5 lg:pt-2">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{
                  fontSize: "var(--text-display-lg-size)",
                  lineHeight: "var(--text-display-lg-leading)",
                  letterSpacing: "var(--text-display-lg-tracking)",
                }}
              >
                Pilih tema undanganmu
              </h2>
              <p className="mt-2.5 max-w-[44ch] text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
                Coba demo langsungnya. Cocok, lanjut checkout. Mau tanya dulu,
                silakan chat WA.
              </p>

              {campaignBanner}
            </RevealSection>

            <RevealSection
              delay={0.08}
              className="w-full max-w-[520px] lg:col-span-7 lg:row-span-2 lg:ml-auto"
            >
              <CatalogGrid
                templates={templates}
                hargaNormal={hargaNormal}
                activeCampaign={activeCampaign}
                compactWrapper
              />
            </RevealSection>

            <RevealSection delay={0.12} className="lg:col-span-5">
              {priceSummaryCard}
            </RevealSection>
          </div>
        ) : (
          <>
            <RevealSection className="max-w-2xl">
              <h2
                className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
                style={{
                  fontSize: "var(--text-display-lg-size)",
                  lineHeight: "var(--text-display-lg-leading)",
                  letterSpacing: "var(--text-display-lg-tracking)",
                }}
              >
                Pilih tema undanganmu
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
                Coba demo langsungnya. Cocok, lanjut checkout. Mau tanya dulu,
                silakan chat WA.
              </p>
              {campaignBanner}
            </RevealSection>

            <CatalogGrid
              templates={templates}
              hargaNormal={hargaNormal}
              activeCampaign={activeCampaign}
            />

            <RevealSection delay={0.1} className="mt-8">
              {priceSummaryCard}
            </RevealSection>
          </>
        )}
      </div>
    </section>
  );
}
