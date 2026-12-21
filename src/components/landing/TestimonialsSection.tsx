import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getInitials } from "@/lib/domain/initials";
import type { ApprovedPublicTestimonial } from "@/lib/services/landing";

export { getInitials };

interface TestimonialsSectionProps {
  readonly testimonials: readonly ApprovedPublicTestimonial[];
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
      className="border-t border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-14 md:py-24"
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
              className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 shadow-[var(--shadow-xs)]"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-primary)]"
                >
                  {getInitials(item.namaTampilan)}
                </span>
                <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)]">
                  {item.namaTampilan}
                </p>
              </div>

              <div
                className="mt-4 flex items-center gap-0.5"
                role="img"
                aria-label={`Rating ${item.rating} dari 5`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <MaterialIcon
                    key={star}
                    name="star"
                    filled={star <= item.rating}
                    className={`text-[18px] ${
                      star <= item.rating
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-muted-soft)]"
                    }`}
                  />
                ))}
              </div>

              <p className="mt-3 text-[14px] leading-[1.65] text-[var(--color-body)] md:text-[15px]">
                {item.ulasan}
              </p>

              <p className="mt-auto border-t border-[var(--color-hairline-soft)] pt-3.5 text-[13px] font-medium text-[var(--color-muted)]">
                Theme: {item.templateNama}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
