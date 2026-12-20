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
    <article className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-4 transition-shadow duration-200 hover:shadow-[var(--shadow-ambient)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline-soft)] bg-[var(--color-surface-card)]">
        <Image
          src={template.gambarPreview}
          alt={`Preview tema ${template.nama}`}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover"
        />
      </div>

      {template.badge ? (
        <div className="mt-3">
          <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-3 py-1 font-[family-name:var(--font-display)] text-[12px] font-medium text-[var(--color-ink)]">
            {template.badge}
          </span>
        </div>
      ) : null}

      {activeCampaign ? (
        <div className="mt-2">
          <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-on-primary)]">
            {activeCampaign.labelDiskon}
          </span>
        </div>
      ) : null}

      {hasRating && template.rating ? (
        <div
          className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-ink)]"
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

      <h3 className="mt-3 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[1.35] text-[var(--color-ink)] lg:text-[18px]">
        {template.nama}
      </h3>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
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

      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <a
          href={template.linkDemo}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full"
        >
          Preview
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
