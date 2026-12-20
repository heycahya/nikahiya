import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QrisPaymentCard } from "../QrisPaymentCard";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const baseProps = {
  kodeOrder: "NKH-2027-0001",
  trackingToken: "0123456789abcdef0123456789abcdef",
  totalBayar: 219000,
  batasBayar: "2027-01-10T10:00:00Z",
  qrisImageUrl: "/assets/images/qris-nikahiya.jpg",
  petunjukPembayaran:
    "Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya.",
  completePath: "/checkout/selesai/NKH-2027-0001?token=abc",
  trackingPath: "/order/NKH-2027-0001?token=abc",
  waHref: "https://wa.me/6287723143269",
};

describe("QrisPaymentCard", () => {
  it("renders uncropped QRIS image with object-contain and upload form when awaiting payment", () => {
    render(
      <QrisPaymentCard
        {...baseProps}
        statusOrder="baru"
        statusPembayaran="menunggu_pembayaran"
      />,
    );

    const img = screen.getByRole("img", { name: "QRIS resmi Nikahiya.id" });
    expect(img).toHaveAttribute("src", "/assets/images/qris-nikahiya.jpg");
    expect(img.className).toContain("object-contain");
    expect(screen.getByLabelText("Upload Bukti Bayar")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Kirim Bukti Bayar" }),
    ).toBeDisabled();
  });

  it("hides upload form and shows expired message when order is batal", () => {
    render(
      <QrisPaymentCard
        {...baseProps}
        statusOrder="batal"
        statusPembayaran="menunggu_pembayaran"
      />,
    );

    expect(
      screen.getByText(
        "Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin via WhatsApp kalau kamu masih mau order.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Upload Bukti Bayar"),
    ).not.toBeInTheDocument();
  });

  it("allows re-upload when proof is rejected", () => {
    render(
      <QrisPaymentCard
        {...baseProps}
        statusOrder="baru"
        statusPembayaran="bukti_ditolak"
      />,
    );

    expect(
      screen.getByText(
        "Bukti bayar ditolak. Upload ulang bukti bayarnya, atau hubungi admin via WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Upload Bukti Bayar")).toBeInTheDocument();
  });
});
