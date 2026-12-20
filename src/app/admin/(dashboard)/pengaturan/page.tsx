import { SiteSettingsManager } from "@/components/admin/SiteSettingsManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminSiteSettings } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdminUser();
  const data = await getAdminSiteSettings();
  return <SiteSettingsManager initial={data} adminEmail={admin.email} />;
}
