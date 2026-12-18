import { fireEvent, render, screen } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { describe, expect, it, vi } from "vitest";
import { Navbar } from "../Navbar";

vi.mock("next/image", () => ({
  default: (
    rawProps: ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean },
  ) => {
    const props = { ...rawProps };
    delete props.priority;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={props.alt ?? ""} {...props} />;
  },
}));

describe("Navbar", () => {
  it("renders horizontal terracotta logo, 4 nav links, and 1 Kontak link", () => {
    render(<Navbar />);

    const brandLink = screen.getByRole("link", { name: /nikahiya\.id/i });
    expect(brandLink).toHaveAttribute("href", "/");

    const logoImg = screen.getByAltText("Nikahiya.id");
    expect(logoImg).toHaveAttribute(
      "src",
      "/assets/logo/horizontal/nikahiya-horizontal-terracotta-no-bg.svg",
    );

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
    expect(screen.getByRole("link", { name: "Kontak" })).toHaveAttribute(
      "href",
      "/#footer",
    );

    expect(
      screen.queryByRole("link", { name: /katalog/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /harga/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /order sekarang/i }),
    ).not.toBeInTheDocument();
  });

  it("toggles mobile drawer and closes on Escape or link click", () => {
    render(<Navbar />);

    const toggleButton = screen.getByRole("button", {
      name: /buka menu navigasi/i,
    });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("navigation", { name: /menu navigasi mobile/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    const mobileNav = screen.getByRole("navigation", {
      name: /menu navigasi mobile/i,
    });
    expect(mobileNav).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("navigation", { name: /menu navigasi mobile/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(toggleButton);
    const mobileLinks = screen.getAllByRole("link", { name: "Kontak" });
    const drawerContactLink = mobileLinks[mobileLinks.length - 1];
    expect(drawerContactLink).toBeDefined();
    if (drawerContactLink) {
      fireEvent.click(drawerContactLink);
    }
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });
});
