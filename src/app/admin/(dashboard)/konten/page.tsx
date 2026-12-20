import { ContentPriceManager } from "@/components/admin/ContentPriceManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminContentSettings } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdminUser();
  const data = await getAdminContentSettings();
  return <ContentPriceManager initial={data} />;
}
