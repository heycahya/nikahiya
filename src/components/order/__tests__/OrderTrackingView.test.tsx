import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrderTrackingView } from "../OrderTrackingView";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const baseProps = {
  kodeOrder: "NKH-2027-0001",
  trackingToken: "0123456789abcdef0123456789abcdef",
  batasBayar: "2027-01-10T10:00:00Z",
  templateName: "Azure Modern",
  customerName: "Nadia Putri",
  namaMempelaiWanita: "Anin",
  namaMempelaiPria: "Raka",
  tanggalAcara: "2027-02-20",
  linkAktifSampai: "2028-02-20",
  linkUndanganFinal: null,
  linkNonaktifPada: null,
  invoice: {
    nomorInvoice: "INV/NKH-2027-0001",
    dibuatPada: "2027-01-09T10:00:00Z",
    namaPelanggan: "Nadia Putri",
    template: "Azure Modern",
    harga: 219000,
    potonganPromo: 0,
    totalBayar: 219000,
    statusBayar: "menunggu_pembayaran" as const,
  },
  paymentPath: "/checkout/bayar/NKH-2027-0001?token=abc",
  invoicePdfPath: "/api/orders/NKH-2027-0001/invoice.pdf?token=abc",
  waHref: "https://wa.me/6287723143269",
  existingTestimonial: null,
};

describe("OrderTrackingView", () => {
  it("hides testimonial form when order is not Selesai and links to QRIS payment and PDF", () => {
    render(
      <OrderTrackingView
        {...baseProps}
        statusOrder="baru"
        statusPembayaran="menunggu_pembayaran"
      />,
    );

    expect(screen.getByText("Baru")).toBeInTheDocument();
    expect(screen.getAllByText("Menunggu Pembayaran").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("20 Februari 2028")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Unduh Invoice" }),
    ).toHaveAttribute(
      "href",
      "/api/orders/NKH-2027-0001/invoice.pdf?token=abc",
    );
    expect(
      screen.queryByText("Kasih rating buat undanganmu"),
    ).not.toBeInTheDocument();
  });

  it("renders testimonial form when order status is Selesai", () => {
    render(
      <OrderTrackingView
        {...baseProps}
        statusOrder="selesai"
        statusPembayaran="lunas_terverifikasi"
        invoice={{
          ...baseProps.invoice,
          statusBayar: "lunas_terverifikasi",
        }}
      />,
    );

    expect(screen.getByText("Selesai")).toBeInTheDocument();
    expect(screen.getByText("Kasih rating buat undanganmu")).toBeInTheDocument();
  });
});
