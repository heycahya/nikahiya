import { describe, expect, it } from "vitest";
import {
  buildPaymentProofObjectPath,
  PAYMENT_PROOF_MAX_BYTES,
  sanitizeFileName,
  STORAGE_BUCKETS,
  validatePaymentProofFile,
} from "../storage";

describe("supabase storage helpers", () => {
  it("defines expected buckets and validates payment proof metadata", () => {
    expect(STORAGE_BUCKETS.paymentProofs).toBe("payment-proofs");

    expect(
      validatePaymentProofFile({
        size: 1024,
        type: "image/jpeg",
        name: "bukti.jpg",
      }),
    ).toEqual({ valid: true });

    expect(
      validatePaymentProofFile({
        size: 0,
        type: "image/jpeg",
        name: "kosong.jpg",
      }).valid,
    ).toBe(false);

    expect(
      validatePaymentProofFile({
        size: PAYMENT_PROOF_MAX_BYTES + 1,
        type: "image/png",
        name: "besar.png",
      }).valid,
    ).toBe(false);

    expect(
      validatePaymentProofFile({
        size: 1024,
        type: "text/html",
        name: "bad.html",
      }).valid,
    ).toBe(false);
  });

  it("sanitizes filenames against path traversal and builds scoped object paths", () => {
    expect(sanitizeFileName("../../etc/Bukti Bayar Final!!.JPG")).toBe(
      "bukti-bayar-final.jpg",
    );
    expect(sanitizeFileName("///")).toBe("bukti-bayar");

    const path = buildPaymentProofObjectPath(
      "NKH-2027-0001",
      "../Bukti Transfer.png",
      new Date("2027-01-01T00:00:00Z"),
    );
    expect(path).toBe("NKH-2027-0001/1798761600000-bukti-transfer.png");
    expect(() =>
      buildPaymentProofObjectPath("BAD", "bukti.jpg"),
    ).toThrow();
  });
});
