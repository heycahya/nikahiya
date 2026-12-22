import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: sendMock,
    },
  })),
}));

import {
  sendNewOrderEmails,
  sendPaymentProofUploadedEmail,
} from "../email";

const SAMPLE_ORDER = {
  kodeOrder: "NKH-2026-0001",
  nomorInvoice: "INV/NKH-2026-0001",
  customerName: "Sari <script>alert(1)</script>",
  customerEmail: "sari@example.com",
  customerWhatsApp: "081234567890",
  templateName: "Azure Modern",
  namaMempelaiWanita: "Sari",
  namaMempelaiPria: "Bima",
  tanggalAcara: "2027-02-20",
  totalBayar: 219000,
  batasBayar: "2026-12-23T01:00:00Z",
  trackingUrl: "/checkout/bayar/NKH-2026-0001?token=abc",
};

describe("Resend email service", () => {
  beforeEach(() => {
    sendMock.mockReset();
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubEnv("RESEND_FROM_EMAIL", "Nikahiya.id <order@nikahiya.my.id>");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nikahiya.my.id");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("skips sending gracefully when env vars are missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const orderRes = await sendNewOrderEmails(SAMPLE_ORDER);
    const proofRes = await sendPaymentProofUploadedEmail({
      kodeOrder: "NKH-2026-0001",
      templateName: "Azure Modern",
      customerName: "Sari",
      totalBayar: 219000,
    });

    expect(orderRes).toEqual({ adminSent: false, customerSent: false, skipped: true });
    expect(proofRes).toEqual({ sent: false, skipped: true });
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("sends admin & customer emails with HTML-escaped user input", async () => {
    sendMock.mockResolvedValue({ data: { id: "email-1" }, error: null });

    const res = await sendNewOrderEmails(SAMPLE_ORDER);
    expect(res).toEqual({ adminSent: true, customerSent: true });
    expect(sendMock).toHaveBeenCalledTimes(2);

    const adminCall = sendMock.mock.calls[0]?.[0] as {
      from: string;
      to: string;
      subject: string;
      html: string;
    };
    const customerCall = sendMock.mock.calls[1]?.[0] as {
      from: string;
      to: string;
      subject: string;
      html: string;
    };

    expect(adminCall.from).toBe("Nikahiya.id <order@nikahiya.my.id>");
    expect(adminCall.to).toBe("nikahiya.id@gmail.com");
    expect(adminCall.html).not.toContain("<script>");
    expect(adminCall.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");

    expect(customerCall.to).toBe("sari@example.com");
    expect(customerCall.html).toContain("https://nikahiya.my.id/checkout/bayar/NKH-2026-0001?token=abc");
  });

  it("never throws when Resend returns an error or rejects", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    sendMock.mockRejectedValueOnce(new Error("network down"));

    const res = await sendPaymentProofUploadedEmail({
      kodeOrder: "NKH-2026-0001",
      templateName: "Azure Modern",
      customerName: "Sari",
      totalBayar: 219000,
    });
    expect(res).toEqual({ sent: false });
  });
});
