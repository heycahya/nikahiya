import { formatRupiah } from "@/lib/domain/pricing";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";
import { CatalogGrid } from "./CatalogGrid";

interface CatalogSectionProps {
  readonly templates: readonly CatalogTemplateItem[];
  readonly hargaNormal: number;
  readonly activeCampaign: ActivePublicCampaign | null;
}

export function CatalogSection({
  templates,
  hargaNormal,
  activeCampaign,
}: CatalogSectionProps) {
  const formattedPrice = formatRupiah(hargaNormal);
  const isSingleLaunch = templates.length === 1;

  const campaignBanner = activeCampaign ? (
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-primary-soft)] px-4 py-3 text-[14px] text-[var(--color-ink)]">
      <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-primary)]">
        {activeCampaign.labelDiskon}
      </span>
      <span className="font-semibold">{activeCampaign.namaCampaign}</span>
      {activeCampaign.kode ? (
        <span className="rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[13px] font-medium">
          {activeCampaign.kode}
        </span>
      ) : null}
    </div>
  ) : null;

  const priceNote = (
    <p className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-5 py-4 text-[14px] leading-[1.65] text-[var(--color-body)]">
      {formattedPrice}. Bayar lunas via QRIS sebelum pengerjaan dimulai. Revisi
      maksimal 2x, selesai 2x24 jam setelah data lengkap. Link undangan aktif 1
      tahun sejak tanggal acara.
    </p>
  );

  return (
    <section
      id="produk"
      className="border-y border-[var(--color-hairline)] bg-[var(--color-surface-card)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        {isSingleLaunch ? (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-6">
            <div className="flex flex-col lg:col-span-5 lg:pt-2">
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
              <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
                Lihat demonya dulu. Kalau cocok, lanjut checkout. Kalau masih
                ragu, konsultasi dulu di WA.
              </p>

              {campaignBanner}
            </div>

            <div className="w-full max-w-[520px] lg:col-span-7 lg:row-span-2 lg:ml-auto">
              <CatalogGrid
                templates={templates}
                hargaNormal={hargaNormal}
                activeCampaign={activeCampaign}
                compactWrapper
              />
            </div>

            <div className="lg:col-span-5">{priceNote}</div>
          </div>
        ) : (
          <>
            <div className="max-w-2xl">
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
                Lihat demonya dulu. Kalau cocok, lanjut checkout. Kalau masih
                ragu, konsultasi dulu di WA.
              </p>
            </div>

            {campaignBanner}

            <CatalogGrid
              templates={templates}
              hargaNormal={hargaNormal}
              activeCampaign={activeCampaign}
            />

            <div className="mt-8">{priceNote}</div>
          </>
        )}
      </div>
    </section>
  );
}
