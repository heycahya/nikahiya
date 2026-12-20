// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { hasValidPaymentProofMagicBytes } from "@/lib/supabase/storage";
import {
  buildCheckoutCompletePath,
  buildCheckoutPaymentPath,
} from "@/lib/domain/invoice";
import { PROMO_FAILURE_MESSAGE } from "@/lib/domain/pricing";

vi.mock("server-only", () => ({}));

const mockState = {
  orderRow: null as Record<string, unknown> | null,
  storageUploadError: null as Error | null,
  storageRemoved: [] as string[],
  paymentInsertError: null as Error | null,
  rpcResult: { data: null as unknown, error: null as { message: string } | null },
  promoRows: [] as Array<Record<string, unknown>>,
};

vi.mock("@/lib/services/settings", () => ({
  getGlobalPriceIdr: vi.fn(async () => 219000),
  getPublicSiteSettings: vi.fn(async () => ({
    hargaNormal: 219000,
    campaignAktifId: null,
    nomorWhatsAppOrder: "6287723143269",
    qrisImageUrl: "/assets/images/qris-nikahiya.jpg",
    petunjukPembayaran: "Scan QRIS",
  })),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    rpc: vi.fn(async (name: string) => {
      if (name === "cancel_expired_orders") {
        return { data: 0, error: null };
      }
      return mockState.rpcResult;
    }),
    storage: {
      from: () => ({
        upload: vi.fn(async () => ({ error: mockState.storageUploadError })),
        remove: vi.fn(async (paths: string[]) => {
          mockState.storageRemoved.push(...paths);
          return { error: null };
        }),
      }),
    },
    from: (table: string) => {
      if (table === "promo_codes") {
        return {
          select: () => ({
            not: () => ({
              eq: async () => ({ data: mockState.promoRows, error: null }),
            }),
          }),
        };
      }
      if (table === "orders") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: mockState.orderRow, error: null }),
              }),
            }),
          }),
          update: () => ({
            eq: async () => ({ error: null }),
          }),
        };
      }
      if (table === "payments") {
        return {
          insert: () => ({
            select: () => ({
              single: async () =>
                mockState.paymentInsertError
                  ? { data: null, error: mockState.paymentInsertError }
                  : { data: { id: "pay-1" }, error: null },
            }),
          }),
          delete: () => ({
            eq: async () => ({ error: null }),
          }),
        };
      }
      return {
        update: () => ({
          eq: async () => ({ error: null }),
        }),
        insert: async () => ({ error: null }),
      };
    },
  }),
}));

import {
  OrderServiceError,
  submitCustomerTestimonialForOrder,
  submitPaymentProofForOrder,
  validatePromoCodeForCheckout,
} from "../orders";

const VALID_TOKEN = "0123456789abcdef0123456789abcdef";

function makePngFile(name = "bukti.png"): File {
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  return new File([pngBytes], name, { type: "image/png" });
}

describe("Slice 4 helpers & order service guards", () => {
  it("validates magic bytes for JPEG, PNG, WEBP, and PDF and rejects spoofed files", () => {
    expect(
      hasValidPaymentProofMagicBytes(
        new Uint8Array([0xff, 0xd8, 0xff, 0xe0]),
        "image/jpeg",
      ),
    ).toBe(true);
    expect(
      hasValidPaymentProofMagicBytes(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        "image/png",
      ),
    ).toBe(true);
    expect(
      hasValidPaymentProofMagicBytes(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42,
          0x50,
        ]),
        "image/webp",
      ),
    ).toBe(true);
    expect(
      hasValidPaymentProofMagicBytes(
        new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]),
        "application/pdf",
      ),
    ).toBe(true);
    expect(
      hasValidPaymentProofMagicBytes(
        new TextEncoder().encode("not a jpeg"),
        "image/jpeg",
      ),
    ).toBe(false);
    expect(
      buildCheckoutPaymentPath("NKH-2027-0001", VALID_TOKEN),
    ).toBe(`/checkout/bayar/NKH-2027-0001?token=${VALID_TOKEN}`);
    expect(
      buildCheckoutCompletePath("NKH-2027-0001", VALID_TOKEN),
    ).toBe(`/checkout/selesai/NKH-2027-0001?token=${VALID_TOKEN}`);
  });

  it("rejects empty or unknown promo codes with official copy message", async () => {
    mockState.promoRows = [];
    const emptyRes = await validatePromoCodeForCheckout("  ");
    expect(emptyRes.valid).toBe(false);
    expect(emptyRes.message).toBe(PROMO_FAILURE_MESSAGE);
    expect(emptyRes.totalBayar).toBe(219000);

    const unknownRes = await validatePromoCodeForCheckout("TIDAKADA");
    expect(unknownRes.valid).toBe(false);
    expect(unknownRes.message).toBe(PROMO_FAILURE_MESSAGE);
  });

  it("blocks invalid token, expired order, duplicate upload, spoofed MIME, and rolls back storage on DB failure", async () => {
    mockState.storageRemoved = [];
    mockState.paymentInsertError = null;

    await expect(
      submitPaymentProofForOrder("NKH-2027-0001", "bad-token", makePngFile()),
    ).rejects.toMatchObject({ status: 404 });

    mockState.orderRow = {
      id: "ord-1",
      kode_order: "NKH-2027-0001",
      status_order: "batal",
      status_pembayaran: "menunggu_pembayaran",
      total_bayar: 219000,
    };
    await expect(
      submitPaymentProofForOrder("NKH-2027-0001", VALID_TOKEN, makePngFile()),
    ).rejects.toMatchObject({ status: 409 });

    mockState.orderRow = {
      id: "ord-1",
      kode_order: "NKH-2027-0001",
      status_order: "baru",
      status_pembayaran: "bukti_diunggah",
      total_bayar: 219000,
    };
    await expect(
      submitPaymentProofForOrder("NKH-2027-0001", VALID_TOKEN, makePngFile()),
    ).rejects.toMatchObject({ status: 409 });

    mockState.orderRow = {
      id: "ord-1",
      kode_order: "NKH-2027-0001",
      status_order: "baru",
      status_pembayaran: "menunggu_pembayaran",
      total_bayar: 219000,
    };
    const spoofed = new File(["hello"], "fake.jpg", { type: "image/jpeg" });
    await expect(
      submitPaymentProofForOrder("NKH-2027-0001", VALID_TOKEN, spoofed),
    ).rejects.toBeInstanceOf(OrderServiceError);

    mockState.paymentInsertError = new Error("db error");
    await expect(
      submitPaymentProofForOrder("NKH-2027-0001", VALID_TOKEN, makePngFile()),
    ).rejects.toMatchObject({ status: 500 });
    expect(mockState.storageRemoved).toHaveLength(1);
  });

  it("rejects out-of-range rating or over-300 char testimonial before hitting RPC", async () => {
    mockState.orderRow = { id: "ord-1" };
    await expect(
      submitCustomerTestimonialForOrder("NKH-2027-0001", VALID_TOKEN, {
        rating: 4.5,
        ulasan: "Bagus sekali",
        namaTampilan: "Anin & Raka",
      }),
    ).rejects.toMatchObject({ status: 400 });

    await expect(
      submitCustomerTestimonialForOrder("NKH-2027-0001", VALID_TOKEN, {
        rating: 5,
        ulasan: "a".repeat(301),
        namaTampilan: "Anin & Raka",
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
