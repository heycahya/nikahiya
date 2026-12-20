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
      className="bg-[var(--color-canvas)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        <div className="max-w-xl">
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
          <p className="mt-2.5 text-[15px] leading-[1.6] text-[var(--color-body)] md:text-[16px]">
            Empat langkah. Ordernya di web, konsultasinya tetap bisa di WA.
          </p>
        </div>

        <ol className="relative mt-9 grid grid-cols-1 gap-7 lg:mt-11 lg:grid-cols-4 lg:gap-8">
          {ORDER_STEPS.map((step, index) => {
            const hasNext = index < ORDER_STEPS.length - 1;
            return (
              <li
                key={step.number}
                className="relative flex items-start gap-4 lg:flex-col lg:gap-0"
              >
                {hasNext ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-7 left-[19px] top-10 w-px bg-[var(--color-hairline)] lg:hidden"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 left-10 top-5 hidden h-px bg-[var(--color-hairline)] lg:block"
                    />
                  </>
                ) : null}
                <span className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-semibold text-[var(--color-primary)]">
                  {step.number}
                </span>
                <div className="pt-0.5 lg:pt-5">
                  <h3 className="font-[family-name:var(--font-display)] text-[16px] font-semibold leading-[1.35] text-[var(--color-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--color-body)]">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-5 sm:flex-row sm:items-center sm:px-6">
          <p className="max-w-2xl text-[14px] leading-[1.6] text-[var(--color-body)]">
            Mau tanya dulu sebelum checkout juga bisa. Klik Konsultasi WA,
            ngobrol dulu, ordernya tetap diarahkan ke checkout web biar tercatat
            rapi.
          </p>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-full shrink-0 sm:w-auto"
          >
            Konsultasi WA
          </a>
        </div>
      </div>
    </section>
  );
}
