import type { ApprovedPublicTestimonial } from "@/lib/services/landing";

interface TestimonialsSectionProps {
  readonly testimonials: readonly ApprovedPublicTestimonial[];
}

export function getInitials(displayName: string): string {
  const words = displayName
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter((word) => word.length > 0);
  if (words.length === 0) {
    return "N";
  }
  const first = words[0]?.[0] ?? "";
  const second = words[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimoni"
      className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-[88px]"
    >
      <div className="container-page">
        <h2
          className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
          style={{
            fontSize: "var(--text-display-lg-size)",
            lineHeight: "var(--text-display-lg-leading)",
            letterSpacing: "var(--text-display-lg-tracking)",
          }}
        >
          Kata Mereka
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-card)] font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-primary)]"
                >
                  {getInitials(item.namaTampilan)}
                </span>
                <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)]">
                  {item.namaTampilan}
                </p>
              </div>

              <div
                className="mt-4 flex items-center gap-1"
                role="img"
                aria-label={`Rating ${item.rating} dari 5`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill={star <= item.rating ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                    className={
                      star <= item.rating
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-hairline)]"
                    }
                  >
                    <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.31l-5.8 3.06 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                  </svg>
                ))}
              </div>

              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--color-body)] md:text-[15px]">
                {item.ulasan}
              </p>

              <p className="mt-auto pt-4 text-[13px] font-medium text-[var(--color-muted)]">
                Theme: {item.templateNama}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
