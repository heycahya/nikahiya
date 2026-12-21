import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ADMIN_MENU_ITEMS, AdminShell } from "../AdminShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin",
}));

vi.mock("@/app/admin/login/actions", () => ({
  signOutAdmin: vi.fn(),
}));

describe("AdminShell", () => {
  it("renders all 12 official menus in order with queue badges", () => {
    expect(ADMIN_MENU_ITEMS).toHaveLength(12);
    render(
      <AdminShell
        adminEmail="admin@nikahiya.id"
        badges={{ pendingPayments: 3, pendingTestimonials: 2 }}
      >
        <div>Konten Ringkasan</div>
      </AdminShell>,
    );

    const labels = ADMIN_MENU_ITEMS.map((item) => item.label);
    expect(labels).toEqual([
      "Ringkasan",
      "Order",
      "Pembayaran",
      "Produk",
      "Promo / Campaign",
      "Pelanggan",
      "Invoice",
      "Keuangan",
      "Testimoni",
      "Media Partner",
      "Konten & Harga",
      "Pengaturan",
    ]);

    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Konten Ringkasan")).toBeInTheDocument();
  });
});
