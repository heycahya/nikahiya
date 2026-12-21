import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/RevealSection";
import { buildWhatsAppUrl } from "@/config/site";

interface HowToOrderSectionProps {
  readonly whatsappNumber: string;
}

const ORDER_STEPS = [
  {
    number: "01",
    title: "Pilih tema",
    description:
      "Buka katalog dan klik Preview untuk mencoba demo undangan aslinya.",
    tiltClass: "md:-rotate-[2.2deg]",
    offsetClass: "md:mt-0",
    panelBg: "bg-[#FDF0E7]",
    numberColor: "text-[#B84A26]",
    pinOuter: "from-[#F08660] via-[#D64E27] to-[#8E2B12]",
    pinStem: "bg-[#8E2B12]",
  },
  {
    number: "02",
    title: "Checkout & bayar QRIS",
    description:
      "Isi data singkat lalu bayar lunas via QRIS dalam 1×24 jam. Tanpa DP.",
    tiltClass: "md:rotate-[2deg]",
    offsetClass: "md:mt-16",
    panelBg: "bg-[#E9F1FA]",
    numberColor: "text-[#355E99]",
    pinOuter: "from-[#7FA7E6] via-[#416EBF] to-[#26437D]",
    pinStem: "bg-[#26437D]",
  },
  {
    number: "03",
    title: "Kirim data & revisi",
    description:
      "Setelah pembayaran terverifikasi, kirim data acara. Tersedia revisi hingga 2×.",
    tiltClass: "md:-rotate-[1.6deg]",
    offsetClass: "md:mt-2",
    panelBg: "bg-[#F3ECFB]",
    numberColor: "text-[#6D47A8]",
    pinOuter: "from-[#AE8CE6] via-[#7A50C4] to-[#4A2C82]",
    pinStem: "bg-[#4A2C82]",
  },
  {
    number: "04",
    title: "Link siap dibagikan",
    description:
      "Selesai 2×24 jam setelah data lengkap. Link aktif 1 tahun sejak tanggal acara.",
    tiltClass: "md:rotate-[2.1deg]",
    offsetClass: "md:mt-14",
    panelBg: "bg-[#EAF3EE]",
    numberColor: "text-[#2E6F40]",
    pinOuter: "from-[#7AB88F] via-[#3B8255] to-[#214D31]",
    pinStem: "bg-[#214D31]",
  },
] as const;

export function HowToOrderSection({ whatsappNumber }: HowToOrderSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section
      id="cara-order"
      className="overflow-x-clip border-y border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-16 md:py-24"
    >
      <div className="container-page">
        <RevealSection className="mx-auto max-w-xl text-center">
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
          <p className="mt-3 text-[16px] leading-[1.65] text-[var(--color-body)]">
            Empat langkah ringan dari pilih tema sampai link siap disebar ke
            tamu.
          </p>
        </RevealSection>

        <div className="relative mx-auto mt-14 max-w-[1060px] md:mt-16">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <path
              d="M 135 90 C 225 45, 290 120, 380 165 C 465 205, 540 120, 625 95 C 715 70, 790 135, 875 160"
              fill="none"
              stroke="#B7AB9E"
              strokeWidth="2.2"
              strokeDasharray="7 8"
              strokeLinecap="round"
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 120 640"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-10 left-1/2 top-10 h-[calc(100%-5rem)] w-28 -translate-x-1/2 md:hidden"
          >
            <path
              d="M 60 0 C 96 105, 24 215, 60 320 C 96 425, 24 535, 60 640"
              fill="none"
              stroke="#B7AB9E"
              strokeWidth="2.2"
              strokeDasharray="7 8"
              strokeLinecap="round"
            />
          </svg>

          <StaggerContainer
            as="ol"
            className="relative z-10 grid grid-cols-1 gap-10 md:grid-cols-4 md:items-start md:gap-5 lg:gap-7"
          >
            {ORDER_STEPS.map((step) => (
              <StaggerItem
                as="li"
                key={step.number}
                className={`flex justify-center ${step.offsetClass}`}
              >
                <article
                  className={`group relative w-full max-w-[300px] rounded-[20px] border border-[var(--color-hairline-soft)] bg-white p-2.5 pt-5 shadow-[0_18px_36px_-14px_rgba(24,22,21,0.16),0_4px_10px_-3px_rgba(24,22,21,0.06)] transition-all duration-300 ease-out hover:z-20 hover:-translate-y-1.5 hover:rotate-0 hover:shadow-[0_24px_44px_-14px_rgba(24,22,21,0.22)] ${step.tiltClass}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3.5 left-1/2 flex -translate-x-1/2 flex-col items-center"
                  >
                    <span
                      className={`relative block h-7 w-7 rounded-full bg-gradient-to-br shadow-[0_6px_10px_-2px_rgba(24,22,21,0.34)] ${step.pinOuter}`}
                    >
                      <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-white/70 blur-[0.4px]" />
                    </span>
                    <span
                      className={`-mt-1 block h-2 w-2 rounded-b-full opacity-90 shadow-[0_2px_4px_rgba(0,0,0,0.28)] ${step.pinStem}`}
                    />
                  </span>

                  <div className={`rounded-[13px] p-5 ${step.panelBg}`}>
                    <span
                      className={`block font-[family-name:var(--font-display)] text-[1.4rem] font-bold italic leading-none tracking-tight tabular-nums ${step.numberColor}`}
                    >
                      {step.number}
                    </span>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-[18px] font-bold leading-[1.28] text-[var(--color-ink)]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--color-body)]">
                      {step.description}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <RevealSection delay={0.1}>
          <div className="mx-auto mt-14 flex max-w-[1060px] flex-col items-start justify-between gap-4 rounded-[20px] border border-[var(--color-hairline)] bg-white p-5 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-start gap-3 sm:items-center">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <MaterialIcon name="chat" className="text-[21px]" />
              </span>
              <p className="max-w-2xl text-[15px] leading-[1.6] text-[var(--color-body)]">
                Masih ingin tanya-tanya dulu? Chat lewat WhatsApp sebelum
                checkout, nanti tetap kami arahkan ke order web biar rapi.
              </p>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full shrink-0 sm:w-auto"
            >
              <span>Konsultasi WA</span>
              <span className="sr-only"> (membuka tab baru)</span>
              <MaterialIcon name="open_in_new" className="text-[16px]" />
            </a>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
