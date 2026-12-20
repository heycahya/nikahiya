import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ADMIN_HOME_PATH, getAuthenticatedAdmin } from "@/lib/auth/admin";
import { SITE_NAME } from "@/config/site";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect(ADMIN_HOME_PATH);
  }

  return (
    <section className="container-page flex min-h-[60dvh] items-center justify-center py-12 md:py-16">
      <div className="w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6 md:p-8">
        <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary)]">
          Area Internal
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-[24px] font-bold leading-tight text-[var(--color-ink)]">
          Masuk Dashboard {SITE_NAME}
        </h1>
        <p className="mt-2 text-[14px] text-[var(--color-muted)]">
          Khusus akun admin tunggal Nikahiya.id.
        </p>
        <LoginForm />
      </div>
    </section>
  );
}
