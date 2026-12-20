import { ProductsManager } from "@/components/admin/ProductsManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminTemplates } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requireAdminUser();
  const templates = await getAdminTemplates();
  return <ProductsManager initialTemplates={templates} />;
}
