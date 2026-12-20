import { NextResponse } from "next/server";
import { getAdminOrders, requireAdminApi } from "@/lib/services/admin-dashboard";
import {
  createOrderFromCheckout,
  OrderServiceError,
} from "@/lib/services/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const data = await getAdminOrders({
    search: url.searchParams.get("search") ?? undefined,
    statusOrder: url.searchParams.get("status") ?? undefined,
    statusPembayaran: url.searchParams.get("payment") ?? undefined,
  });

  return NextResponse.json(
    { ok: true, data },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload order manual tidak valid" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const created = await createOrderFromCheckout(body, "manual_whatsapp");
    return NextResponse.json(
      { ok: true, data: created },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { ok: false, error: "Gagal membuat order manual" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
