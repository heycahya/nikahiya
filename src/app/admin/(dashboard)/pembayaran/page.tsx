import { PaymentsManager } from "@/components/admin/PaymentsManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminPayments } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireAdminUser();
  const params = await searchParams;
  const status = Array.isArray(params.status) ? params.status[0] : params.status;
  const payments = await getAdminPayments();

  return (
    <PaymentsManager
      initialPayments={payments}
      initialStatus={status ?? "menunggu"}
    />
  );
}
