import { describe, expect, it } from "vitest";
import {
  canTransitionOrderStatus,
  canTransitionPaymentStatus,
  isOrderStatus,
  isPaymentStatus,
  isTestimonialStatus,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  TESTIMONIAL_STATUS_LABELS,
} from "@/types/domain";
import {
  calculateInvitationActiveUntil,
  calculatePaymentDeadline,
  canCustomerSubmitOrEditTestimonial,
  checkoutInputSchema,
  formatInvoiceNumber,
  formatOrderCode,
  getJakartaYear,
  hasForbiddenCheckoutGiftField,
  isOrderPaymentExpired,
  normalizeWhatsAppNumber,
  orderSupplementaryDetailsSchema,
  parseIsoDate,
  testimonialInputSchema,
} from "../order";

describe("order domain logic", () => {
  it("formats order codes, invoice numbers, and Asia/Jakarta year", () => {
    expect(getJakartaYear(new Date("2026-12-31T18:30:00Z"))).toBe(2027);
    expect(formatOrderCode(2027, 1)).toBe("NKH-2027-0001");
    expect(formatOrderCode(2027, 12345)).toBe("NKH-2027-12345");
    expect(formatInvoiceNumber("NKH-2027-0001")).toBe("INV/NKH-2027-0001");

    expect(() => formatOrderCode(27, 1)).toThrow(RangeError);
    expect(() => formatOrderCode(2027, 0)).toThrow(RangeError);
    expect(() => formatInvoiceNumber("BAD-0001")).toThrow();
  });

  it("calculates 24-hour payment deadline and expiry rule accurately", () => {
    const createdAt = new Date("2027-01-01T10:00:00Z");
    const deadline = calculatePaymentDeadline(createdAt);
    expect(deadline.toISOString()).toBe("2027-01-02T10:00:00.000Z");

    expect(
      isOrderPaymentExpired(
        {
          status_order: "baru",
          status_pembayaran: "menunggu_pembayaran",
          batas_bayar: deadline,
        },
        new Date("2027-01-02T10:00:01Z"),
      ),
    ).toBe(true);

    expect(
      isOrderPaymentExpired(
        {
          status_order: "baru",
          status_pembayaran: "bukti_diunggah",
          batas_bayar: deadline,
        },
        new Date("2027-01-03T10:00:00Z"),
      ),
    ).toBe(false);

    expect(
      isOrderPaymentExpired(
        {
          status_order: "baru",
          status_pembayaran: "bukti_ditolak",
          batas_bayar: deadline,
        },
        new Date("2027-01-02T11:00:00Z"),
      ),
    ).toBe(true);
  });

  it("computes 1-year invitation active date including leap days", () => {
    expect(parseIsoDate("2027-02-29")).toBeNull();
    expect(calculateInvitationActiveUntil("2027-02-20").toISOString()).toBe(
      "2028-02-20T00:00:00.000Z",
    );
    expect(calculateInvitationActiveUntil("2028-02-29").toISOString()).toBe(
      "2029-02-28T00:00:00.000Z",
    );
    expect(() => calculateInvitationActiveUntil("bukan-tanggal")).toThrow();
  });

  it("normalizes Indonesian WhatsApp numbers and rejects invalid ones", () => {
    expect(normalizeWhatsAppNumber("0877-2314-3269")).toBe("6287723143269");
    expect(normalizeWhatsAppNumber("+62 877 2314 3269")).toBe("6287723143269");
    expect(normalizeWhatsAppNumber("87723143269")).toBe("6287723143269");
    expect(() => normalizeWhatsAppNumber("12345")).toThrow();
  });

  it("validates checkout and testimonial schemas according to PRD rules", () => {
    const validCheckout = checkoutInputSchema.safeParse({
      namaPemesan: "Anin Putri",
      nomorWhatsApp: "0877-2314-3269",
      email: "ANIN@example.com",
      namaMempelaiWanita: "Anin Putri",
      namaPanggilanWanita: "Anin",
      namaMempelaiPria: "Raka Pratama",
      namaPanggilanPria: "Raka",
      tanggalAcara: "2027-02-20",
      jamAcara: "08.00 - Selesai WIB",
      namaLokasi: "Rumah Keluarga Prameswari",
      kotaAcara: "Bandung",
      templateSlug: "01-azure-modern",
      kodePromo: "  hemat20  ",
    });
    expect(validCheckout.success).toBe(true);
    if (validCheckout.success) {
      expect(validCheckout.data.email).toBe("anin@example.com");
      expect(validCheckout.data.kodePromo).toBe("HEMAT20");
      expect(validCheckout.data.catatan).toBe("");
    }

    expect(
      checkoutInputSchema.safeParse({
        namaPemesan: "Anin Putri",
        nomorWhatsApp: "0877-2314-3269",
        email: "anin@example.com",
        namaMempelaiWanita: "Anin Putri",
        namaMempelaiPria: "Raka Pratama",
        tanggalAcara: "2027-02-20",
        templateSlug: "01-azure-modern",
      }).success,
    ).toBe(false);

    expect(
      hasForbiddenCheckoutGiftField({ amplopDigitalTamu: { daftarAkun: [] } }),
    ).toBe(true);
    expect(hasForbiddenCheckoutGiftField({ namaPemesan: "Anin" })).toBe(false);

    expect(
      orderSupplementaryDetailsSchema.safeParse({
        detailMempelaiAcara: {
          mapsAkadUrl: "javascript:alert(1)",
        },
      }).success,
    ).toBe(false);

    expect(
      orderSupplementaryDetailsSchema.safeParse({
        detailMempelaiAcara: {
          mapsAkadUrl: "https://maps.app.goo.gl/example",
          linkFoto: "https://drive.google.com/drive/folders/abc",
        },
        amplopDigitalTamu: {
          daftarAkun: [
            { penyedia: "BCA", nomorTujuan: "1234567890", atasNama: "Anin" },
          ],
          alamatKadoFisik: "Jl. Melati No. 1",
        },
      }).success,
    ).toBe(true);

    expect(
      testimonialInputSchema.safeParse({
        rating: 5,
        ulasan: "a".repeat(301),
        namaTampilan: "Anin & Raka",
      }).success,
    ).toBe(false);

    expect(
      testimonialInputSchema.safeParse({
        rating: 5,
        ulasan: "Bagus banget dan proses cepat!",
        namaTampilan: "Anin & Raka",
      }).success,
    ).toBe(true);

    expect(canCustomerSubmitOrEditTestimonial("selesai", null)).toBe(true);
    expect(
      canCustomerSubmitOrEditTestimonial("selesai", "menunggu_persetujuan"),
    ).toBe(true);
    expect(canCustomerSubmitOrEditTestimonial("selesai", "disetujui")).toBe(
      false,
    );
    expect(canCustomerSubmitOrEditTestimonial("dikerjakan", null)).toBe(false);
  });

  it("enforces official status labels and transition rules", () => {
    expect(ORDER_STATUS_LABELS.selesai).toBe("Selesai");
    expect(PAYMENT_STATUS_LABELS.lunas_terverifikasi).toBe(
      "Lunas / Terverifikasi",
    );
    expect(TESTIMONIAL_STATUS_LABELS.menunggu_persetujuan).toBe(
      "Menunggu Persetujuan",
    );
    expect(isOrderStatus("baru")).toBe(true);
    expect(isOrderStatus("invalid")).toBe(false);
    expect(isPaymentStatus("bukti_diunggah")).toBe(true);
    expect(isTestimonialStatus("disetujui")).toBe(true);

    expect(canTransitionOrderStatus("baru", "dikerjakan", "bukti_diunggah")).toBe(
      false,
    );
    expect(
      canTransitionOrderStatus("baru", "dikerjakan", "lunas_terverifikasi"),
    ).toBe(true);
    expect(canTransitionOrderStatus("batal", "baru", "menunggu_pembayaran")).toBe(
      true,
    );
    expect(
      canTransitionPaymentStatus("menunggu_pembayaran", "lunas_terverifikasi"),
    ).toBe(false);
    expect(
      canTransitionPaymentStatus("bukti_diunggah", "lunas_terverifikasi"),
    ).toBe(true);
  });
});
