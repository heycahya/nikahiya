import Image from "next/image";

interface IntroSectionProps {
  readonly introText: string;
}

export function IntroSection({ introText }: IntroSectionProps) {
  return (
    <section className="border-y border-[var(--color-hairline)] bg-[var(--color-surface-soft)] py-12 md:py-16">
      <div className="container-page flex flex-col items-center text-center">
        <Image
          src="/assets/logo/symbol/nikahiya-logo-terracotta-no-bg.svg"
          alt=""
          width={28}
          height={32}
          aria-hidden="true"
          loading="eager"
          className="h-7 w-auto opacity-85"
        />
        <div
          aria-hidden="true"
          className="mt-4 h-px w-10 bg-[var(--color-primary)]/45"
        />
        <p className="mt-5 max-w-[62ch] font-[family-name:var(--font-display)] text-[17px] font-medium leading-[1.65] tracking-[-0.01em] text-[var(--color-ink)] md:text-[21px]">
          {introText}
        </p>
      </div>
    </section>
  );
}
