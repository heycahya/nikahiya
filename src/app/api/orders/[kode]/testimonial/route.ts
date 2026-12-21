import { NextResponse } from "next/server";
import { z } from "zod";
import {
  enforceRateLimit,
  PUBLIC_RATE_LIMITS,
} from "@/lib/security/rate-limit";
import {
  OrderServiceError,
  submitCustomerTestimonialForOrder,
} from "@/lib/services/orders";

export const dynamic = "force-dynamic";

const testimonialBodySchema = z.object({
  token: z.string().trim().min(1, "Order tidak ditemukan"),
  rating: z.unknown(),
  ulasan: z.unknown(),
  namaTampilan: z.unknown(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ kode: string }> },
) {
  const rateLimitResponse = enforceRateLimit(
    request,
    PUBLIC_RATE_LIMITS.testimonial,
  );
  if (rateLimitResponse) return rateLimitResponse;

  const { kode } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload testimoni tidak valid" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsedEnvelope = testimonialBodySchema.safeParse(body);
  if (!parsedEnvelope.success) {
    return NextResponse.json(
      { ok: false, error: "Order tidak ditemukan" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await submitCustomerTestimonialForOrder(
      decodeURIComponent(kode),
      parsedEnvelope.data.token,
      {
        rating: parsedEnvelope.data.rating,
        ulasan: parsedEnvelope.data.ulasan,
        namaTampilan: parsedEnvelope.data.namaTampilan,
      },
    );
    return NextResponse.json(
      { ok: true, data: result },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("Error simpan testimoni", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan testimoni. Coba lagi." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
