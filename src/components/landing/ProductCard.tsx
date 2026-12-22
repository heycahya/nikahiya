import Image from "next/image";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { formatRupiah } from "@/lib/domain/pricing";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";
import { BuyTemplateLink } from "./BuyTemplateLink";

interface ProductCardProps {
  readonly template: CatalogTemplateItem;
  readonly hargaNormal: number;
  readonly activeCampaign: ActivePublicCampaign | null;
}

export function ProductCard({
  template,
  hargaNormal,
  activeCampaign,
}: ProductCardProps) {
  const checkoutHref = `/checkout?theme=${encodeURIComponent(template.slug)}`;
  const hasRating = template.rating !== null && template.rating.count > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] shadow-[var(--shadow-sm)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-[var(--color-accent-clay)] hover:shadow-[var(--shadow-lg)]">
      <div className="p-3 pb-0">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[var(--color-hairline-soft)] bg-gradient-to-br from-[var(--color-surface-peach)] to-[var(--color-surface-sand)]">
          <Image
            src={template.gambarPreview}
            alt={`Preview tema ${template.nama}`}
            fill
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 520px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {template.badge ? (
          <div className="mb-2.5">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-3 py-1 font-[family-name:var(--font-display)] text-[12px] font-medium text-[var(--color-ink)]">
              {template.badge}
            </span>
          </div>
        ) : null}

        {activeCampaign ? (
          <div className="mb-2.5">
            <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-primary)]">
              {activeCampaign.labelDiskon}
            </span>
          </div>
        ) : null}

        {hasRating && template.rating ? (
          <div
            role="img"
            className="mb-2.5 flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-ink)]"
            aria-label={`Rating ${template.rating.average} dari 5 berdasarkan ${template.rating.count} ulasan`}
          >
            <MaterialIcon
              name="star"
              filled
              className="text-[16px] text-[var(--color-primary)]"
            />
            <span className="tabular-nums font-semibold">
              {template.rating.average.toFixed(1)}
            </span>
            <span className="tabular-nums text-[var(--color-muted)]">
              ({template.rating.count} ulasan)
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
          <h3 className="font-[family-name:var(--font-display)] text-[19px] font-semibold leading-[1.3] text-[var(--color-ink)] lg:text-[21px]">
            {template.nama}
          </h3>

          <div className="flex flex-wrap items-baseline gap-2">
            {activeCampaign ? (
              <>
                <p className="tabular-nums font-[family-name:var(--font-display)] text-[21px] font-bold text-[var(--color-ink)]">
                  {formatRupiah(activeCampaign.hargaSetelahDiskon)}
                </p>
                <del className="tabular-nums text-[14px] text-[var(--color-muted-soft)] line-through">
                  <span className="sr-only">Harga normal </span>
                  {formatRupiah(hargaNormal)}
                </del>
              </>
            ) : (
              <p className="tabular-nums font-[family-name:var(--font-display)] text-[21px] font-bold text-[var(--color-ink)]">
                {formatRupiah(hargaNormal)}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--color-hairline-soft)] pt-4 min-[340px]:grid-cols-2">
          <a
            href={template.linkDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-full px-4"
          >
            <span>Preview</span>
            <span className="sr-only"> (membuka tab baru)</span>
            <MaterialIcon name="open_in_new" className="text-[17px]" />
          </a>
          <BuyTemplateLink
            href={checkoutHref}
            templateSlug={template.slug}
            templateName={template.nama}
            className="btn-primary w-full px-4"
          >
            <span>Beli</span>
            <MaterialIcon name="arrow_forward" className="text-[17px]" />
          </BuyTemplateLink>
        </div>
      </div>
    </article>
  );
}
