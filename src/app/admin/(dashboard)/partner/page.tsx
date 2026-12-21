import { MediaPartnersManager } from "@/components/admin/MediaPartnersManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminMediaPartners } from "@/lib/services/media-partners";

export const dynamic = "force-dynamic";

export default async function AdminMediaPartnersPage() {
  await requireAdminUser();
  const partners = await getAdminMediaPartners();
  return <MediaPartnersManager initialPartners={partners} />;
}
