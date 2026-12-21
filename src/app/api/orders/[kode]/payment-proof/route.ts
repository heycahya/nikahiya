import { NextResponse } from "next/server";
import { buildCheckoutCompletePath } from "@/lib/domain/invoice";
import {
  enforceRateLimit,
  PUBLIC_RATE_LIMITS,
} from "@/lib/security/rate-limit";
import {
  OrderServiceError,
  submitPaymentProofForOrder,
} from "@/lib/services/orders";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ kode: string }> },
) {
  const rateLimitResponse = enforceRateLimit(
    request,
    PUBLIC_RATE_LIMITS.paymentProof,
  );
  if (rateLimitResponse) return rateLimitResponse;

  const { kode } = await context.params;
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Data upload tidak valid" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const rawToken = formData.get("token");
  const rawFile = formData.get("file");
  const token = typeof rawToken === "string" ? rawToken.trim() : "";

  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Order tidak ditemukan" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!(rawFile instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Pilih file bukti bayar terlebih dahulu" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const result = await submitPaymentProofForOrder(
      decodeURIComponent(kode),
      token,
      rawFile,
    );
    const nextUrl = buildCheckoutCompletePath(decodeURIComponent(kode), token);
    return NextResponse.json(
      {
        ok: true,
        data: {
          ...result,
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
    console.error("Error upload bukti bayar", {
      message: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { ok: false, error: "Gagal mengunggah bukti bayar. Coba lagi." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
