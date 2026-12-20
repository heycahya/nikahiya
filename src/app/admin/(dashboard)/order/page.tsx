import { OrdersManager } from "@/components/admin/OrdersManager";
import { requireAdminUser } from "@/lib/auth/admin";
import {
  getAdminOrders,
  getAdminTemplates,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  readonly searchParams: Promise<{
    status?: string | string[];
    detail?: string | string[];
  }>;
}) {
  await requireAdminUser();
  const params = await searchParams;
  const status = Array.isArray(params.status) ? params.status[0] : params.status;
  const detail = Array.isArray(params.detail) ? params.detail[0] : params.detail;

  const [orders, templates] = await Promise.all([
    getAdminOrders(),
    getAdminTemplates(),
  ]);

  return (
    <OrdersManager
      initialOrders={orders}
      activeTemplates={templates
        .filter((t) => t.statusAktif)
        .map((t) => ({ slug: t.slug, nama: t.nama }))}
      initialStatusFilter={status ?? "all"}
      initialDetailId={detail}
    />
  );
}
