import { PromosManager } from "@/components/admin/PromosManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminPromos } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPromosPage() {
  await requireAdminUser();
  const promos = await getAdminPromos();
  return <PromosManager initialPromos={promos} />;
}
