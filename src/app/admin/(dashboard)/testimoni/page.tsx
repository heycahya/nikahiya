import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { requireAdminUser } from "@/lib/auth/admin";
import { getAdminTestimonials } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireAdminUser();
  const params = await searchParams;
  const status = Array.isArray(params.status) ? params.status[0] : params.status;
  const { items, pendingCount } = await getAdminTestimonials();

  return (
    <TestimonialsManager
      initialItems={items}
      pendingCount={pendingCount}
      initialStatus={status ?? "menunggu_persetujuan"}
    />
  );
}
