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

  return (
    <section
      id="produk"
      className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)]">
          Undangan Digital Web
        </p>
        <h2
          className="mt-2 font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-lg-size)",
            lineHeight: "var(--text-display-lg-leading)",
            letterSpacing: "var(--text-display-lg-tracking)",
          }}
        >
          Pilih tema undanganmu
        </h2>
        <p className="mt-2 max-w-2xl text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
          Lihat demonya dulu. Kalau cocok, lanjut checkout. Kalau masih ragu,
          konsultasi dulu di WA.
        </p>

        {activeCampaign ? (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-primary-soft)] px-4 py-3 text-[14px] text-[var(--color-ink)]">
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
        ) : null}

        <CatalogGrid
          templates={templates}
          hargaNormal={hargaNormal}
          activeCampaign={activeCampaign}
        />

        <p className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-5 py-4 text-[14px] leading-[1.6] text-[var(--color-body)]">
          {formattedPrice}. Bayar lunas via QRIS sebelum pengerjaan dimulai.
          Revisi maksimal 2x, selesai 2x24 jam setelah data lengkap. Link
          undangan aktif 1 tahun sejak tanggal acara.
        </p>
      </div>
    </section>
  );
}
