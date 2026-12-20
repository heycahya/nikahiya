import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OrdersManager } from "../OrdersManager";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("OrdersManager", () => {
  it("renders empty state, CSV export link, and manual order button", () => {
    render(
      <OrdersManager
        initialOrders={[]}
        activeTemplates={[{ slug: "01-azure-modern", nama: "Azure Modern" }]}
      />,
    );

    expect(screen.getByText("Belum ada order yang cocok.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Ekspor CSV" }),
    ).toHaveAttribute("href", expect.stringContaining("/api/admin/export?type=orders"));
    expect(
      screen.getByRole("button", { name: "Tambah Order Manual" }),
    ).toBeInTheDocument();
  });
});
