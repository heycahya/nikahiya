import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentsManager } from "../PaymentsManager";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("PaymentsManager", () => {
  it("renders pending payment proof card with verify and reject actions", () => {
    render(
      <PaymentsManager
        initialPayments={[
          {
            id: "pay-1",
            orderId: "ord-1",
            kodeOrder: "NKH-2027-0001",
            customerName: "Nadia Putri",
            orderTotalBayar: 219000,
            orderStatus: "baru",
            orderPaymentStatus: "bukti_diunggah",
            nominal: 219000,
            statusVerifikasi: "menunggu",
            buktiBayarUrl: "NKH-2027-0001/123-bukti.png",
            buktiSignedUrl: "https://example.supabase.co/signed-proof",
            diverifikasiPada: null,
            catatanAdmin: "",
            dibuatPada: "2027-01-05T03:00:00Z",
          },
        ]}
      />,
    );

    expect(screen.getByText("NKH-2027-0001")).toBeInTheDocument();
    expect(screen.getByText("Nadia Putri")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Verifikasi / Lunas" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tolak Bukti" }),
    ).toBeInTheDocument();
  });
});
