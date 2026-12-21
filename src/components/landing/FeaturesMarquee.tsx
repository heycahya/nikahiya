import { MaterialIcon } from "@/components/ui/MaterialIcon";

const MARQUEE_ITEMS = [
  { icon: "design_services", label: "Dirangkai khusus per order" },
  { icon: "waving_hand", label: "Nama tamu di sampul" },
  { icon: "task_alt", label: "RSVP real-time" },
  { icon: "link", label: "Semua info di satu link" },
  { icon: "schedule", label: "Jadi 2×24 jam" },
  { icon: "edit", label: "Revisi maksimal 2×" },
  { icon: "event_available", label: "Link aktif 1 tahun" },
  { icon: "qr_code_2", label: "Bayar lunas QRIS" },
] as const;

export function FeaturesMarquee() {
  return (
    <section
      aria-label="Keunggulan utama Nikahiya"
      className="border-b border-[var(--color-hairline)] bg-[var(--color-surface-charcoal)] py-4 text-[var(--color-on-dark)]"
    >
      <div className="marquee-wrapper marquee-fade overflow-hidden">
        <div className="marquee-track flex items-center">
          {[0, 1].map((dupIndex) => (
            <ul
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8"
            >
              {MARQUEE_ITEMS.map((item) => (
                <li
                  key={`${dupIndex}-${item.label}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 font-[family-name:var(--font-display)] text-[13.5px] font-medium tracking-[0.01em] text-[var(--color-on-dark)] transition-colors hover:border-[var(--color-accent-clay)]/50 hover:bg-white/[0.1]"
                >
                  <MaterialIcon
                    name={item.icon}
                    className="text-[17px] text-[var(--color-accent-clay)]"
                  />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
