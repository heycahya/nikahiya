import { NextResponse } from "next/server";
import { buildCheckoutPaymentPath } from "@/lib/domain/invoice";
import { hasForbiddenCheckoutGiftField } from "@/lib/domain/order";
import {
  enforceRateLimit,
  PUBLIC_RATE_LIMITS,
} from "@/lib/security/rate-limit";
import {
  createOrderFromCheckout,
  OrderServiceError,
} from "@/lib/services/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(
    request,
    PUBLIC_RATE_LIMITS.createOrder,
  );
  if (rateLimitResponse) return rateLimitResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload order tidak valid" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (hasForbiddenCheckoutGiftField(body)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Data amplop digital untuk tamu belum boleh diisi di Step 1 Checkout. Lengkapi setelah pembayaran terverifikasi.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const created = await createOrderFromCheckout(body, "web");
    const nextUrl = buildCheckoutPaymentPath(
      created.kodeOrder,
      created.trackingToken,
    );
    return NextResponse.json(
      {
        ok: true,
        data: {
          kodeOrder: created.kodeOrder,
          trackingToken: created.trackingToken,
          nomorInvoice: created.nomorInvoice,
          hargaAwal: created.hargaAwal,
          potonganPromo: created.potonganPromo,
          totalBayar: created.totalBayar,
          batasBayar: created.batasBayar,
          nextUrl,
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Error membuat order", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Gagal membuat order. Coba lagi." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
