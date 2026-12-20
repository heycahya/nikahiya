import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/RevealSection";
import { formatRupiah } from "@/lib/domain/pricing";

interface WhyNikahiyaSectionProps {
  readonly hargaNormal: number;
}

export function WhyNikahiyaSection({ hargaNormal }: WhyNikahiyaSectionProps) {
  const formattedPrice = formatRupiah(hargaNormal);

  const reasons = [
    {
      number: "01",
      icon: "design_services",
      title: "Dirangkai khusus untuk kalian",
      description:
        "Setiap undangan disusun per order sesuai cerita dan detail acaramu, bukan template massal yang tinggal ganti nama.",
    },
    {
      number: "02",
      icon: "waving_hand",
      title: "Tamu disapa dengan namanya",
      description:
        "Nama tamu muncul langsung di halaman sampul sejak link dibuka. Kesan pertama terasa lebih hangat dan personal.",
    },
    {
      number: "03",
      icon: "link",
      title: "Semua informasi di satu link",
      description:
        "RSVP real-time, galeri foto, musik, peta lokasi, hitung mundur, hingga love story tersimpan rapi dalam satu tautan.",
    },
    {
      number: "04",
      icon: "receipt_long",
      title: "Harga dan aturan jelas sejak awal",
      description: `Satu harga ${formattedPrice}, bayar lunas via QRIS. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x.`,
    },
  ] as const;

  return (
    <section className="bg-[var(--color-canvas)] py-14 md:py-24">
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
            Kenapa Nikahiya
          </h2>
        </RevealSection>

        <StaggerContainer className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-10 lg:gap-6">
          {reasons.map((item) => (
            <StaggerItem key={item.number} className="h-full">
              <article className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-accent-clay)] hover:shadow-[var(--shadow-md)] md:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <MaterialIcon name={item.icon} className="text-[22px]" />
                  </span>
                  <span className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-medium text-[var(--color-muted-soft)]">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[18px]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]">
                  {item.description}
                </p>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
