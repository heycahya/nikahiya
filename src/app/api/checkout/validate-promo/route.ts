import { NextResponse } from "next/server";
import { z } from "zod";
import { PROMO_FAILURE_MESSAGE } from "@/lib/domain/pricing";
import {
  enforceRateLimit,
  PUBLIC_RATE_LIMITS,
} from "@/lib/security/rate-limit";
import { validatePromoCodeForCheckout } from "@/lib/services/orders";

export const dynamic = "force-dynamic";

const validatePromoBodySchema = z.object({
  kodePromo: z
    .string()
    .trim()
    .min(1, PROMO_FAILURE_MESSAGE)
    .max(40, PROMO_FAILURE_MESSAGE),
});

export async function POST(request: Request) {
  const rateLimitResponse = enforceRateLimit(
    request,
    PUBLIC_RATE_LIMITS.validatePromo,
  );
  if (rateLimitResponse) return rateLimitResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: PROMO_FAILURE_MESSAGE },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = validatePromoBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: PROMO_FAILURE_MESSAGE },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await validatePromoCodeForCheckout(parsed.data.kodePromo);
    return NextResponse.json(
      { ok: true, data: result },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Error validasi promo checkout", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Gagal memvalidasi kode promo. Coba lagi." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
