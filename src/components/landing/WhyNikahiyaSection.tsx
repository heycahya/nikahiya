import { formatRupiah } from "@/lib/domain/pricing";

interface WhyNikahiyaSectionProps {
  readonly hargaNormal: number;
}

export function WhyNikahiyaSection({ hargaNormal }: WhyNikahiyaSectionProps) {
  const formattedPrice = formatRupiah(hargaNormal);

  const reasons = [
    {
      number: "01",
      title: "Dibuat khusus untuk kalian, bukan template yang dipakai ulang",
      description:
        "Undanganmu dibuat per order, mengikuti cerita dan gaya kalian, jadi tiap undangan dikerjakan satu per satu.",
    },
    {
      number: "02",
      title: "Tamu disambut dengan namanya, sebelum hari H",
      description:
        "Nama tiap tamu tampil di cover undangannya. Tamu buka link, yang menyambut namanya sendiri.",
    },
    {
      number: "03",
      title: "Semua yang perlu ada, dalam satu tautan",
      description:
        "RSVP real-time, galeri foto, musik, peta lokasi, countdown, dan love story ada di satu link. Tamu tidak perlu buka link lain, dan kamu tidak perlu rekap konfirmasi hadir manual dari chat.",
    },
    {
      number: "04",
      title: "Jelas dari awal: harga, waktu, dan revisi",
      description: `Harga ${formattedPrice}. Bayar lunas via QRIS, jadi 2x24 jam setelah data lengkap, revisi maksimal 2x. Semua tertulis sebelum kamu checkout.`,
    },
  ] as const;

  return (
    <section className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-[88px]">
      <div className="container-page">
        <h2
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-lg-size)",
            lineHeight: "var(--text-display-lg-leading)",
            letterSpacing: "var(--text-display-lg-tracking)",
          }}
        >
          Kenapa Nikahiya
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {reasons.map((item) => (
            <article
              key={item.number}
              className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-6 md:p-8"
            >
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-primary)]">
                {item.number}
              </span>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[18px]">
                {item.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
