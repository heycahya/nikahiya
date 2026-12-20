import { FinanceManager } from "@/components/admin/FinanceManager";
import { requireAdminUser } from "@/lib/auth/admin";
import {
  getAdminFinanceSummary,
  type AdminFinancePeriod,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage({
  searchParams,
}: {
  readonly searchParams: Promise<{ period?: string | string[] }>;
}) {
  await requireAdminUser();
  const params = await searchParams;
  const raw = Array.isArray(params.period) ? params.period[0] : params.period;
  const period: AdminFinancePeriod =
    raw === "harian" || raw === "mingguan" || raw === "bulanan"
      ? raw
      : "bulanan";
  const summary = await getAdminFinanceSummary(period);

  return <FinanceManager summary={summary} />;
}
