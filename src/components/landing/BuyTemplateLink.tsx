"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackBuyClick } from "@/lib/analytics/events";

interface BuyTemplateLinkProps {
  readonly href: string;
  readonly templateSlug: string;
  readonly templateName: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function BuyTemplateLink({
  href,
  templateSlug,
  templateName,
  className,
  children,
}: BuyTemplateLinkProps) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={className}
      onClick={() => trackBuyClick({ templateSlug, templateName })}
    >
      {children}
    </Link>
  );
}
