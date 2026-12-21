import { render, screen } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { describe, expect, it, vi } from "vitest";
import { MediaPartnersSection } from "../MediaPartnersSection";

vi.mock("next/image", () => ({
  default: (
    rawProps: ImgHTMLAttributes<HTMLImageElement> & {
      fill?: boolean;
      unoptimized?: boolean;
    },
  ) => {
    const props = { ...rawProps };
    delete props.fill;
    delete props.unoptimized;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={props.alt ?? ""} {...props} />;
  },
}));

describe("MediaPartnersSection", () => {
  it("renders nothing when no active media partners exist", () => {
    const { container } = render(<MediaPartnersSection partners={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders active media partners and rejects unsafe javascript links", () => {
    render(
      <MediaPartnersSection
        partners={[
          {
            id: "mp-1",
            nama: "Studio Cahaya",
            logoUrl: "https://example.com/logo1.png",
            linkUrl: "https://instagram.com/studiocahaya",
            kategori: "Fotografer",
            urutanTampil: 0,
            statusAktif: true,
          },
          {
            id: "mp-2",
            nama: "Partner Unsafe",
            logoUrl: "https://example.com/logo2.png",
            linkUrl: "javascript:alert(1)",
            kategori: null,
            urutanTampil: 1,
            statusAktif: true,
          },
        ]}
      />,
    );

    expect(screen.getByText("Dipercaya bersama rekan pilihan")).toBeInTheDocument();
    expect(screen.getByText("Fotografer")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Studio Cahaya (membuka tab baru)" }),
    ).toHaveAttribute("href", "https://instagram.com/studiocahaya");
    expect(screen.queryByRole("link", { name: /Partner Unsafe/i })).not.toBeInTheDocument();
    expect(screen.getByAltText("Partner Unsafe")).toBeInTheDocument();
  });
});
