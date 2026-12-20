import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/domain/pricing";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";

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
    <article className="group flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-4 transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-muted-soft)] hover:shadow-[var(--shadow-ambient)] sm:p-5">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline-soft)] bg-[var(--color-surface-card)]">
        <Image
          src={template.gambarPreview}
          alt={`Preview tema ${template.nama}`}
          fill
          loading="eager"
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 480px"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      {template.badge ? (
        <div className="mt-4">
          <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-3 py-1 font-[family-name:var(--font-display)] text-[12px] font-medium text-[var(--color-ink)]">
            {template.badge}
          </span>
        </div>
      ) : null}

      {activeCampaign ? (
        <div className="mt-2.5">
          <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-primary)]">
            {activeCampaign.labelDiskon}
          </span>
        </div>
      ) : null}

      {hasRating && template.rating ? (
        <div
          className="mt-2.5 flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-ink)]"
          aria-label={`Rating ${template.rating.average} dari 5 berdasarkan ${template.rating.count} ulasan`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="text-[var(--color-primary)]"
          >
            <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.31l-5.8 3.06 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
          </svg>
          <span className="tabular-nums font-semibold">
            {template.rating.average.toFixed(1)}
          </span>
          <span className="tabular-nums text-[var(--color-muted)]">
            ({template.rating.count} ulasan)
          </span>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-[family-name:var(--font-display)] text-[18px] font-semibold leading-[1.3] text-[var(--color-ink)] lg:text-[20px]">
          {template.nama}
        </h3>

        <div className="flex flex-wrap items-baseline gap-2">
          {activeCampaign ? (
            <>
              <p className="tabular-nums font-[family-name:var(--font-display)] text-[20px] font-bold text-[var(--color-ink)]">
                {formatRupiah(activeCampaign.hargaSetelahDiskon)}
              </p>
              <p className="tabular-nums text-[14px] text-[var(--color-muted-soft)] line-through">
                {formatRupiah(hargaNormal)}
              </p>
            </>
          ) : (
            <p className="tabular-nums font-[family-name:var(--font-display)] text-[20px] font-bold text-[var(--color-ink)]">
              {formatRupiah(hargaNormal)}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[var(--color-hairline-soft)] pt-4">
        <a
          href={template.linkDemo}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full"
        >
          <span>Preview</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 opacity-75"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
        <Link
          href={checkoutHref}
          prefetch={false}
          className="btn-primary w-full"
        >
          Beli
        </Link>
      </div>
    </article>
  );
}
