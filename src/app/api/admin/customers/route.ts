import { NextResponse } from "next/server";
import {
  getAdminCustomers,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const data = await getAdminCustomers({
    search: url.searchParams.get("search") ?? undefined,
    segment: url.searchParams.get("segment") ?? undefined,
    theme: url.searchParams.get("theme") ?? undefined,
  });

  return NextResponse.json(
    { ok: true, data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
