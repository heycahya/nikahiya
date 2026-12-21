import { NextResponse } from "next/server";
import {
  enforceRateLimit,
  PUBLIC_RATE_LIMITS,
} from "@/lib/security/rate-limit";
import {
  saveOrderSupplementaryDetails,
  OrderServiceError,
} from "@/lib/services/orders";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function POST(
  request: Request,
  context: { params: Promise<{ kode: string }> },
) {
  const rateLimitResponse = enforceRateLimit(
    request,
    PUBLIC_RATE_LIMITS.orderDetails,
  );
  if (rateLimitResponse) return rateLimitResponse;

  const { kode } = await context.params;
  let kodeOrder: string;
  try {
    kodeOrder = decodeURIComponent(kode);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Kode order tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  const url = new URL(request.url);
  const trackingToken = url.searchParams.get("token")?.trim() ?? "";

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload data lanjutan tidak valid" },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    await saveOrderSupplementaryDetails(kodeOrder, trackingToken, body);
    return NextResponse.json(
      {
        ok: true,
        data: {
          message: "Data lengkap undangan dan amplop tamu berhasil disimpan.",
        },
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan data lanjutan. Coba lagi." },
      { status: 500, headers: NO_STORE },
    );
  }
}
