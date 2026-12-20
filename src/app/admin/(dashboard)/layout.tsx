import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminNavBadges } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Dashboard Admin",
    template: "%s | Admin Nikahiya.id",
  },
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  const admin = await requireAdminUser();
  const badges = await getAdminNavBadges();

  return (
    <AdminShell adminEmail={admin.email} badges={badges}>
      {children}
    </AdminShell>
  );
}
