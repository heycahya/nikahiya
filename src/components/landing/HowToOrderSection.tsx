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
    icon: "palette",
    title: "Pilih tema",
    description:
      "Buka katalog dan klik Preview untuk mencoba demo aslinya.",
  },
  {
    number: "02",
    icon: "qr_code_2",
    title: "Checkout & bayar QRIS",
    description:
      "Isi data singkat lalu bayar lunas via QRIS dalam 1x24 jam. Tanpa DP.",
  },
  {
    number: "03",
    icon: "edit_note",
    title: "Kirim data & revisi",
    description:
      "Setelah pembayaran terverifikasi, kirim data acaramu. Tersedia hingga 2x revisi.",
  },
  {
    number: "04",
    icon: "celebration",
    title: "Link siap dibagikan",
    description:
      "Selesai 2x24 jam setelah data lengkap. Link final aktif 1 tahun sejak tanggal acara.",
  },
] as const;

export function HowToOrderSection({ whatsappNumber }: HowToOrderSectionProps) {
  const waHref = buildWhatsAppUrl(undefined, whatsappNumber);

  return (
    <section
      id="cara-order"
      className="bg-[var(--color-canvas)] py-14 md:py-24"
    >
      <div className="container-page">
        <RevealSection className="max-w-xl">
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
            Empat langkah singkat. Checkout langsung di web, konsultasi kapan
            saja lewat WA.
          </p>
        </RevealSection>

        <StaggerContainer
          as="ol"
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4"
        >
          {ORDER_STEPS.map((step, index) => (
            <StaggerItem as="li" key={step.number} className="relative h-full">
              <div className="group flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent-clay)] hover:bg-[var(--color-canvas)] hover:shadow-[var(--shadow-md)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--color-hairline)] bg-[var(--color-canvas)] text-[var(--color-primary)] shadow-[var(--shadow-xs)] transition-colors group-hover:border-[var(--color-primary)]/30 group-hover:bg-[var(--color-primary-soft)]">
                    <MaterialIcon name={step.icon} className="text-[22px]" />
                  </span>
                  <span className="rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-2.5 py-1 tabular-nums font-[family-name:var(--font-mono)] text-[12px] font-semibold text-[var(--color-ink)]">
                    Langkah {step.number}
                  </span>
                </div>

                <h3 className="mt-5 font-[family-name:var(--font-display)] text-[16px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[17px]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-body)]">
                  {step.description}
                </p>
              </div>

              {index < ORDER_STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3.5 top-10 z-10 hidden h-7 w-7 items-center justify-center rounded-full border border-[var(--color-hairline)] bg-[var(--color-canvas)] text-[var(--color-muted)] shadow-[var(--shadow-xs)] lg:inline-flex"
                >
                  <MaterialIcon name="chevron_right" className="text-[18px]" />
                </span>
              ) : null}
            </StaggerItem>
          ))}
        </StaggerContainer>

        <RevealSection delay={0.1}>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-start gap-3 sm:items-center">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <MaterialIcon name="chat" className="text-[20px]" />
              </span>
              <p className="max-w-2xl text-[14px] leading-[1.6] text-[var(--color-body)]">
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
