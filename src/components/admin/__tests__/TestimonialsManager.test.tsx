import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TestimonialsManager } from "../TestimonialsManager";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("TestimonialsManager", () => {
  it("displays both mandatory BR-18/BR-19 notices and has no add or edit review buttons", () => {
    render(
      <TestimonialsManager
        pendingCount={1}
        initialItems={[
          {
            id: "t-1",
            orderId: "o-1",
            kodeOrder: "NKH-2027-0001",
            customerName: "Nadia Putri",
            templateName: "Azure Modern",
            orderSelesaiPada: "2027-01-10T03:00:00Z",
            rating: 5,
            ulasan: "Pelayanan cepat dan rapi.",
            namaTampilan: "Anin & Raka",
            statusModerasi: "menunggu_persetujuan",
            urutanTampil: 0,
            dimoderasiPada: null,
            dibuatPada: "2027-01-11T03:00:00Z",
          },
        ]}
      />,
    );

    expect(
      screen.getByText(/Admin tidak bisa mengedit rating atau teks ulasan pelanggan/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Admin tidak bisa membuat testimoni manual/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Tambah Testimoni/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Edit/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Setujui" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tolak" })).toBeInTheDocument();
  });
});
