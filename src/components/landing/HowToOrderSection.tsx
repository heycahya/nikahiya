import { buildWhatsAppUrl } from "@/config/site";

interface HowToOrderSectionProps {
  readonly whatsappNumber: string;
}

const ORDER_STEPS = [
  {
    number: "01",
    title: "Pilih tema",
    description: "Buka Produk, klik Preview buat cek demonya.",
  },
  {
    number: "02",
    title: "Checkout dan bayar",
    description:
      "Isi data di web, bayar lunas via QRIS dalam 1x24 jam. Tidak ada DP.",
  },
  {
    number: "03",
    title: "Kirim data dan revisi",
    description:
      "Kirim data lengkap setelah bayar terverifikasi. Revisi maksimal 2x.",
  },
  {
    number: "04",
    title: "Link jadi",
    description:
      "Undangan selesai 2x24 jam setelah data lengkap diterima. Link final dikirim ke kamu, aktif 1 tahun sejak tanggal acara.",
  },
] as const;

export function HowToOrderSection({ whatsappNumber }: HowToOrderSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section
      id="cara-order"
      className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        <h2
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-lg-size)",
            lineHeight: "var(--text-display-lg-leading)",
            letterSpacing: "var(--text-display-lg-tracking)",
          }}
        >
          Cara Order
        </h2>
        <p className="mt-2 max-w-xl text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
          Empat langkah. Ordernya di web, konsultasinya tetap bisa di WA.
        </p>

        <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {ORDER_STEPS.map((step) => (
            <li
              key={step.number}
              className="relative flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6"
            >
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-primary)]">
                {step.number}
              </span>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-[16px] font-semibold leading-[1.4] text-[var(--color-ink)]">
                {step.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--color-body)]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-5 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-[14px] leading-[1.6] text-[var(--color-body)]">
            Mau tanya dulu sebelum checkout juga bisa. Klik Konsultasi WA,
            ngobrol dulu, ordernya tetap diarahkan ke checkout web biar tercatat
            rapi.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary shrink-0"
          >
            Konsultasi WA
          </a>
        </div>
      </div>
    </section>
  );
}
