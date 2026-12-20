interface IntroSectionProps {
  readonly introText: string;
}

export function IntroSection({ introText }: IntroSectionProps) {
  return (
    <section className="border-t border-[var(--color-hairline-soft)] bg-[var(--color-canvas)] py-14 md:py-20">
      <div className="container-page">
        <p className="mx-auto max-w-[720px] text-center font-[family-name:var(--font-display)] text-[17px] font-medium leading-[1.65] text-[var(--color-ink)] md:text-[20px]">
          {introText}
        </p>
      </div>
    </section>
  );
}
