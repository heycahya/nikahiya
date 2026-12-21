import Image from "next/image";
import { isSafeHttpUrl } from "@/lib/domain/admin-validation";
import type { MediaPartnerItem } from "@/lib/services/media-partners";

interface MediaPartnersSectionProps {
  readonly partners: readonly MediaPartnerItem[];
}

function PartnerBadge({ partner }: { readonly partner: MediaPartnerItem }) {
  const safeLink =
    partner.linkUrl && isSafeHttpUrl(partner.linkUrl) ? partner.linkUrl : null;

  const content = (
    <div className="inline-flex min-h-[56px] shrink-0 items-center gap-3 rounded-full border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-5 py-2.5 shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-accent-clay)] hover:shadow-[var(--shadow-sm)]">
      <div className="relative h-7 w-20 shrink-0">
        <Image
          src={partner.logoUrl}
          alt={partner.nama}
          fill
          sizes="80px"
          unoptimized
          className="object-contain opacity-90 transition-opacity group-hover:opacity-100"
        />
      </div>
      {partner.kategori ? (
        <span className="border-l border-[var(--color-hairline)] pl-3 text-[12px] font-medium text-[var(--color-muted)]">
          {partner.kategori}
        </span>
      ) : null}
    </div>
  );

  return safeLink ? (
    <a
      href={safeLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${partner.nama} (membuka tab baru)`}
      className="group inline-flex min-h-[44px] shrink-0 items-center rounded-full"
    >
      {content}
    </a>
  ) : (
    <div className="group inline-flex shrink-0 items-center">{content}</div>
  );
}

export function MediaPartnersSection({
  partners,
}: MediaPartnersSectionProps) {
  if (partners.length === 0) {
    return null;
  }

  const useMarquee = partners.length >= 4;

  return (
    <section
      id="media-partner"
      aria-label="Media partner Nikahiya"
      className="border-b border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-5"
    >
      <div className="container-page flex flex-col items-center gap-3 md:flex-row md:gap-6">
        <p className="max-w-[185px] shrink-0 text-center font-[family-name:var(--font-display)] text-[12.5px] font-semibold uppercase leading-[1.35] tracking-[0.08em] text-[var(--color-muted)] md:text-left">
          Dipercaya bersama rekan pilihan
        </p>

        {useMarquee ? (
          <div className="marquee-wrapper marquee-fade min-w-0 flex-1 overflow-hidden">
            <div className="marquee-track flex items-center">
              {[0, 1].map((dupIndex) => (
                <ul
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                  className="flex shrink-0 items-center gap-4 pr-4"
                >
                  {partners.map((partner) => (
                    <li key={`${dupIndex}-${partner.id}`} className="shrink-0">
                      <PartnerBadge partner={partner} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ) : (
          <ul className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
            {partners.map((partner) => (
              <li key={partner.id} className="shrink-0">
                <PartnerBadge partner={partner} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
