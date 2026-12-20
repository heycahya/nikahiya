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
    <section className="bg-[var(--color-canvas)] py-14 md:py-20">
      <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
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
          <div
            aria-hidden="true"
            className="mt-4 h-[2px] w-10 bg-[var(--color-primary)]"
          />
        </div>

        <div className="lg:col-span-8">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-hairline)] sm:grid-cols-2">
            {reasons.map((item) => (
              <article
                key={item.number}
                className="flex flex-col bg-[var(--color-surface-card)] p-6 md:p-7"
              >
                <span className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-primary)]">
                  {item.number}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[18px]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
