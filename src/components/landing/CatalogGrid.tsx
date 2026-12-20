"use client";

import { useState } from "react";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";
import { ProductCard } from "./ProductCard";

export const INITIAL_VISIBLE_PRODUCTS = 9;

interface CatalogGridProps {
  readonly templates: readonly CatalogTemplateItem[];
  readonly hargaNormal: number;
  readonly activeCampaign: ActivePublicCampaign | null;
}

export function CatalogGrid({
  templates,
  hargaNormal,
  activeCampaign,
}: CatalogGridProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_PRODUCTS);

  if (templates.length === 0) {
    return (
      <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6 text-center text-[15px] text-[var(--color-muted)]">
        Belum ada tema yang tersedia saat ini.
      </div>
    );
  }

  const visibleTemplates = templates.slice(0, visibleCount);
  const hasMore = templates.length > visibleCount;

  return (
    <div className="mt-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleTemplates.map((template) => (
          <ProductCard
            key={template.id}
            template={template}
            hargaNormal={hargaNormal}
            activeCampaign={activeCampaign}
          />
        ))}
      </div>

      {hasMore ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setVisibleCount(templates.length)}
          >
            Show More
          </button>
        </div>
      ) : null}
    </div>
  );
}
