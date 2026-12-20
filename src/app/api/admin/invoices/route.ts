import { NextResponse } from "next/server";
import {
  getAdminInvoices,
  requireAdminApi,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const data = await getAdminInvoices();
  return NextResponse.json(
    { ok: true, data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
