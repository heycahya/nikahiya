import { CustomersManager } from "@/components/admin/CustomersManager";
import { requireAdminUser } from "@/lib/auth/admin";
import {
  getAdminCustomers,
  getAdminTemplates,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdminUser();
  const [customers, templates] = await Promise.all([
    getAdminCustomers(),
    getAdminTemplates(),
  ]);
  return (
    <CustomersManager
      initialCustomers={customers}
      themeNames={templates.map((t) => t.nama)}
    />
  );
}
