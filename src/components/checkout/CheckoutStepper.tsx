interface CheckoutStepperProps {
  readonly currentStep: 1 | 2 | 3;
}

const STEPS: ReadonlyArray<{ readonly step: 1 | 2 | 3; readonly label: string }> = [
  { step: 1, label: "1 Data" },
  { step: 2, label: "2 Bayar" },
  { step: 3, label: "3 Selesai" },
];

export function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  return (
    <nav
      aria-label="Langkah checkout"
      className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-2 sm:p-3"
    >
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((item) => {
          const isCompleted = item.step < currentStep;
          const isActive = item.step === currentStep;

          return (
            <li
              key={item.step}
              aria-current={isActive ? "step" : undefined}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-md)] px-2 py-2 text-center font-[family-name:var(--font-display)] text-[13px] font-semibold transition-colors sm:text-[14px] ${
                isActive
                  ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                  : isCompleted
                    ? "bg-[var(--color-success-surface)] text-[var(--color-success)]"
                    : "text-[var(--color-muted-soft)]"
              }`}
            >
              {isCompleted ? (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : null}
              <span className="tabular-nums">{item.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
