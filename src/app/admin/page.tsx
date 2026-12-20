import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/admin";
import { signOutAdmin } from "./login/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  robots: { index: false, follow: false },
};

export default async function AdminHomePage() {
  const admin = await requireAdminUser();

  return (
    <section className="container-page py-12 md:py-16">
      <div className="max-w-xl rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6 md:p-8">
        <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-success)]">
          Sesi Aktif
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Dashboard Admin
        </h1>
        <p className="mt-2 text-[14px] text-[var(--color-body)]">
          Terautentikasi sebagai{" "}
          <span className="font-[family-name:var(--font-mono)] font-medium text-[var(--color-ink)]">
            {admin.email}
          </span>
          .
        </p>
        <p className="mt-2 text-[14px] text-[var(--color-muted)]">
          11 menu dashboard dikerjakan pada Slice 5.
        </p>
        <form action={signOutAdmin} className="mt-6">
          <button type="submit" className="btn-secondary">
            Keluar
          </button>
        </form>
      </div>
    </section>
  );
}
