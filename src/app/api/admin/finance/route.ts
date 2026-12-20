import { NextResponse } from "next/server";
import {
  getAdminFinanceSummary,
  requireAdminApi,
  type AdminFinancePeriod,
} from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

function parsePeriod(raw: string | null): AdminFinancePeriod {
  if (raw === "harian" || raw === "mingguan" || raw === "bulanan") {
    return raw;
  }
  return "bulanan";
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const period = parsePeriod(url.searchParams.get("period"));
  const data = await getAdminFinanceSummary(period);

  return NextResponse.json(
    { ok: true, data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
