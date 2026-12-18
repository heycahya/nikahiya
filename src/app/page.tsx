import { SITE_NAME, SITE_TAGLINE } from "@/config/site";

const TOKEN_SWATCHES = [
  { name: "Warm Cream", hex: "#F6EDD9", bg: "var(--color-canvas)", text: "var(--color-ink)" },
  { name: "Terracotta Rust", hex: "#A3381E", bg: "var(--color-primary)", text: "var(--color-on-primary)" },
  { name: "Soft Clay", hex: "#E6BFA9", bg: "var(--color-accent-clay)", text: "var(--color-ink)" },
  { name: "Deep Mahogany", hex: "#2B140E", bg: "var(--color-surface-dark)", text: "var(--color-on-dark)" },
] as const;

export default function HomePage() {
  return (
    <div className="container-page py-12 md:py-16">
      <section id="beranda" className="space-y-4 pb-12">
        <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)]">
          Slice 1 — Layout &amp; Design System Shell
        </span>
        <h1
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-xl-size)",
            lineHeight: "var(--text-display-xl-leading)",
            letterSpacing: "var(--text-display-xl-tracking)",
          }}
        >
          {SITE_NAME}
        </h1>
        <p className="max-w-xl text-[16px] text-[var(--color-body)]">
          {SITE_TAGLINE} Fondasi Next.js + TypeScript, aset brand, tipografi{" "}
          <span className="font-semibold text-[var(--color-ink)]">Switzer</span>{" "}
          &amp; Plus Jakarta Sans, serta shell layout siap digunakan.
        </p>
        <p className="tabular-nums font-[family-name:var(--font-mono)] text-[14px] text-[var(--color-muted)]">
          Format referensi: NKH-2027-0001 · INV/NKH-2027-0001 · Rp219.000
        </p>
      </section>

      <section
        id="produk"
        className="border-t border-[var(--color-hairline)] py-10"
      >
        <h2
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-md-size)",
            lineHeight: "var(--text-display-md-leading)",
            letterSpacing: "var(--text-display-md-tracking)",
          }}
        >
          Palet Token Resmi
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOKEN_SWATCHES.map((swatch) => (
            <div
              key={swatch.name}
              className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] p-5"
              style={{
                backgroundColor: swatch.bg,
                color: swatch.text,
              }}
            >
              <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold">
                {swatch.name}
              </p>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-[13px]">
                {swatch.hex}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="cara-order"
        className="border-t border-[var(--color-hairline)] py-10"
      >
        <h2 className="font-[family-name:var(--font-display)] text-[20px] font-semibold text-[var(--color-ink)]">
          Anchor Cara Order (Placeholder Slice 1)
        </h2>
        <p className="mt-2 text-[14px] text-[var(--color-muted)]">
          Konten lengkap Landing Page &amp; Katalog dikerjakan pada Slice 3.
        </p>
      </section>

      <section
        id="faq"
        className="border-t border-[var(--color-hairline)] py-10"
      >
        <h2 className="font-[family-name:var(--font-display)] text-[20px] font-semibold text-[var(--color-ink)]">
          Anchor FAQ (Placeholder Slice 1)
        </h2>
        <p className="mt-2 text-[14px] text-[var(--color-muted)]">
          Accordion 5 pertanyaan resmi dari copy.md dikerjakan pada Slice 3.
        </p>
      </section>
    </div>
  );
}
