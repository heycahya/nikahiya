import { render, screen } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "../Footer";

vi.mock("next/image", () => ({
  default: (props: ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={props.alt ?? ""} {...props} />
  ),
}));

describe("Footer", () => {
  it("renders official logo, tagline, nav links, 5 contacts, QRIS note, and copyright", () => {
    const { container } = render(<Footer />);

    const footer = container.querySelector("footer#footer");
    expect(footer).not.toBeNull();

    const logo = screen.getByAltText("Nikahiya.id");
    expect(logo).toHaveAttribute(
      "src",
      "/assets/logo/horizontal/nikahiya-horizontal-cream-no-bg.svg",
    );

    expect(screen.getByText("Disambut Sebelum Datang.")).toBeInTheDocument();
    expect(screen.getByText("Pembayaran via QRIS")).toBeInTheDocument();
    expect(
      screen.getByText("© 2026 Nikahiya.id. All rights reserved."),
    ).toBeInTheDocument();
    expect(screen.getByText(/Crafted with love & coffee/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "@heycahya (membuka tab baru)" }),
    ).toHaveAttribute("href", "https://instagram.com/heycahya");

    expect(screen.getByText("0877-2314-3269")).toBeInTheDocument();
    expect(screen.getByText("nikahiya.id@gmail.com")).toBeInTheDocument();
    expect(screen.getAllByText("@nikahiya.id")).toHaveLength(2);
    expect(
      screen.getByRole("link", {
        name: "Facebook: Nikahiya ID (membuka tab baru)",
      }),
    ).toHaveAttribute(
      "href",
      "https://www.facebook.com/profile.php?id=61597788742213",
    );

    const contactLabels = [
      "WhatsApp: 0877-2314-3269 (membuka tab baru)",
      "Gmail: nikahiya.id@gmail.com",
      "Instagram: @nikahiya.id (membuka tab baru)",
      "Facebook: Nikahiya ID (membuka tab baru)",
      "Threads: @nikahiya.id (membuka tab baru)",
    ];
    for (const label of contactLabels) {
      expect(screen.getByRole("link", { name: label })).toHaveClass(
        "min-h-[44px]",
      );
    }

    expect(screen.getByRole("link", { name: "Beranda" })).toHaveAttribute(
      "href",
      "/#beranda",
    );
    expect(screen.getByRole("link", { name: "Produk" })).toHaveAttribute(
      "href",
      "/#produk",
    );
    expect(screen.getByRole("link", { name: "Cara Order" })).toHaveAttribute(
      "href",
      "/#cara-order",
    );
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute(
      "href",
      "/#faq",
    );

    const textContent = footer?.textContent?.toLowerCase() ?? "";
    expect(textContent).not.toContain("clicky");
    expect(textContent).not.toContain("rekening");
  });
});
