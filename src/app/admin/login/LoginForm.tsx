"use client";

import { useActionState } from "react";
import { signInAdmin, type LoginActionState } from "./actions";

const INITIAL_STATE: LoginActionState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    signInAdmin,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="mt-6 space-y-4" noValidate>
      <div>
        <label
          htmlFor="admin-email"
          className="block font-[family-name:var(--font-display)] text-[14px] font-medium text-[var(--color-ink)]"
        >
          Email Admin
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1.5 block min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] placeholder:text-[var(--color-muted-soft)] focus:border-[var(--color-primary)]"
          placeholder="admin@nikahiya.id"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block font-[family-name:var(--font-display)] text-[14px] font-medium text-[var(--color-ink)]"
        >
          Kata Sandi
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5 block min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] placeholder:text-[var(--color-muted-soft)] focus:border-[var(--color-primary)]"
          placeholder="••••••••"
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-surface)] px-3.5 py-2.5 text-[14px] font-medium text-[var(--color-error)]"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary w-full disabled:cursor-not-allowed disabled:bg-[var(--color-primary-disabled)] disabled:text-[var(--color-muted)]"
      >
        {isPending ? "Memproses..." : "Masuk Dashboard"}
      </button>
    </form>
  );
}
