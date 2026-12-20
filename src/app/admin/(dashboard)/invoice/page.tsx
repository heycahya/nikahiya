import { InvoicesManager } from "@/components/admin/InvoicesManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminInvoices } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  await requireAdminUser();
  const invoices = await getAdminInvoices();
  return <InvoicesManager initialInvoices={invoices} />;
}
