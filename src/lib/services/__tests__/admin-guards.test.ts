// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import {
  adminOrderPatchSchema,
  adminSiteSettingsSchema,
  adminTestimonialPatchSchema,
  isSafeHttpUrl,
} from "@/lib/domain/admin-validation";

vi.mock("server-only", () => ({}));

import { aggregateVerifiedPaymentsForFinance } from "../admin-dashboard";

describe("admin guards & finance aggregation", () => {
  it("rejects javascript: URLs and blocks editing testimonial rating or ulasan", () => {
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("https://nikahiya-template-1.pages.dev")).toBe(true);

    expect(
      adminOrderPatchSchema.safeParse({
        action: "update_details",
        linkUndanganFinal: "javascript:alert(1)",
      }).success,
    ).toBe(false);

    expect(
      adminSiteSettingsSchema.safeParse({
        nomorWhatsAppOrder: "087723143269",
        qrisImageUrl: "/assets/images/qris-nikahiya.jpg",
        petunjukPembayaran: "Scan QRIS",
        kontakFooter: {
          whatsapp: "0877-2314-3269",
          gmail: "nikahiya.id@gmail.com",
          instagram: "@nikahiya.id",
          facebook: { label: "Nikahiya ID", url: "javascript:void(0)" },
          threads: "@nikahiya.id",
        },
      }).success,
    ).toBe(false);

    expect(
      adminTestimonialPatchSchema.safeParse({
        statusModerasi: "disetujui",
        rating: 5,
      }).success,
    ).toBe(false);

    expect(
      adminTestimonialPatchSchema.safeParse({
        ulasan: "Diubah diam-diam",
      }).success,
    ).toBe(false);

    expect(
      adminTestimonialPatchSchema.safeParse({
        statusModerasi: "disetujui",
        urutanTampil: 2,
      }).success,
    ).toBe(true);
  });

  it("sums only verified payments from non-cancelled orders", () => {
    const summary = aggregateVerifiedPaymentsForFinance(
      [
        {
          id: "p1",
          order_id: "o1",
          nominal: 219000,
          status_verifikasi: "terverifikasi",
          diverifikasi_pada: "2027-01-10T04:00:00Z",
          dibuat_pada: "2027-01-10T02:00:00Z",
          kodeOrder: "NKH-2027-0001",
          customerName: "Anin",
          templateName: "Azure Modern",
          orderStatus: "selesai",
        },
        {
          id: "p2",
          order_id: "o2",
          nominal: 219000,
          status_verifikasi: "menunggu",
          diverifikasi_pada: null,
          dibuat_pada: "2027-01-10T02:00:00Z",
          kodeOrder: "NKH-2027-0002",
          customerName: "Bima",
          templateName: "Azure Modern",
          orderStatus: "baru",
        },
        {
          id: "p3",
          order_id: "o3",
          nominal: 219000,
          status_verifikasi: "terverifikasi",
          diverifikasi_pada: "2027-01-11T04:00:00Z",
          dibuat_pada: "2027-01-11T02:00:00Z",
          kodeOrder: "NKH-2027-0003",
          customerName: "Citra",
          templateName: "Azure Modern",
          orderStatus: "batal",
        },
      ],
      "bulanan",
    );

    expect(summary.totalIncome).toBe(219000);
    expect(summary.transactionCount).toBe(1);
    expect(summary.buckets).toHaveLength(1);
    expect(summary.buckets[0]?.key).toBe("2027-01");
  });
});
