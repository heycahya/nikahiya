import { NextResponse } from "next/server";
import {
  getAdminTestimonials,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status") ?? "all";
  const data = await getAdminTestimonials(status);

  return NextResponse.json(
    { ok: true, data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
