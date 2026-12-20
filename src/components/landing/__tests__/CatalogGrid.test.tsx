import { fireEvent, render, screen } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { describe, expect, it, vi } from "vitest";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";
import { CatalogGrid } from "../CatalogGrid";

vi.mock("next/image", () => ({
  default: (
    rawProps: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean },
  ) => {
    const props = { ...rawProps };
    delete props.fill;
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={props.alt ?? ""} {...props} />;
  },
}));

function makeTemplate(
  index: number,
  overrides?: Partial<CatalogTemplateItem>,
): CatalogTemplateItem {
  return {
    id: `tpl-${index}`,
    nama: index === 1 ? "Azure Modern" : `Theme ${index}`,
    slug: index === 1 ? "01-azure-modern" : `theme-${index}`,
    kategori: "Undangan Digital Web",
    deskripsi: "Deskripsi tema",
    gambarPreview: "/assets/images/og-social-card.png",
    linkDemo: `https://demo.example.com/${index}`,
    fitur: ["Nama tamu personal"],
    badge: null,
    urutanTampil: index,
    rating: null,
    ...overrides,
  };
}

describe("CatalogGrid & ProductCard", () => {
  it("renders honest empty message when no active templates exist", () => {
    render(
      <CatalogGrid templates={[]} hargaNormal={219000} activeCampaign={null} />,
    );
    expect(
      screen.getByText("Belum ada tema yang tersedia saat ini."),
    ).toBeInTheDocument();
  });

  it("renders launch card without badge, disc, rating, or Show More and wires Preview + Beli", () => {
    render(
      <CatalogGrid
        templates={[makeTemplate(1)]}
        hargaNormal={219000}
        activeCampaign={null}
      />,
    );

    expect(screen.getByText("Azure Modern")).toBeInTheDocument();
    expect(screen.getByText("Rp219.000")).toBeInTheDocument();
    expect(screen.queryByText(/hemat/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/ulasan/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Show More" }),
    ).not.toBeInTheDocument();

    const preview = screen.getByRole("link", {
      name: "Preview (membuka tab baru)",
    });
    expect(preview).toHaveAttribute("href", "https://demo.example.com/1");
    expect(preview).toHaveAttribute("target", "_blank");
    expect(preview).toHaveAttribute("rel", "noopener noreferrer");

    const beli = screen.getByRole("link", { name: "Beli" });
    expect(beli).toHaveAttribute("href", "/checkout?theme=01-azure-modern");
  });

  it("renders badge, disc, strikethrough price, and rating when data is present", () => {
    const campaign: ActivePublicCampaign = {
      id: "cmp-1",
      namaCampaign: "Promo Launch",
      deskripsi: "Diskon launch",
      jenisPotongan: "nominal",
      nilaiPotongan: 19000,
      kode: "HEMAT19",
      potonganPromo: 19000,
      hargaSetelahDiskon: 200000,
      labelDiskon: "Hemat Rp19.000",
    };

    render(
      <CatalogGrid
        templates={[
          makeTemplate(1, {
            badge: "Terbaru",
            rating: { average: 4.5, count: 3 },
          }),
        ]}
        hargaNormal={219000}
        activeCampaign={campaign}
      />,
    );

    expect(screen.getByText("Terbaru")).toBeInTheDocument();
    expect(screen.getByText("Hemat Rp19.000")).toBeInTheDocument();
    expect(screen.getByText("4.5")).toBeInTheDocument();
    expect(screen.getByText("(3 ulasan)")).toBeInTheDocument();
    expect(screen.getByText("Rp200.000")).toBeInTheDocument();
    expect(screen.getByText("Rp219.000")).toHaveClass("line-through");
  });

  it("hides Show More at 9 items and reveals remaining items when > 9", () => {
    const nineItems = Array.from({ length: 9 }, (_, i) => makeTemplate(i + 1));
    const { unmount } = render(
      <CatalogGrid
        templates={nineItems}
        hargaNormal={219000}
        activeCampaign={null}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Show More" }),
    ).not.toBeInTheDocument();
    unmount();

    const elevenItems = Array.from({ length: 11 }, (_, i) =>
      makeTemplate(i + 1),
    );
    render(
      <CatalogGrid
        templates={elevenItems}
        hargaNormal={219000}
        activeCampaign={null}
      />,
    );

    expect(screen.queryByText("Theme 10")).not.toBeInTheDocument();
    const showMore = screen.getByRole("button", { name: "Show More" });
    fireEvent.click(showMore);
    expect(screen.getByText("Theme 10")).toBeInTheDocument();
    expect(screen.getByText("Theme 11")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Show More" }),
    ).not.toBeInTheDocument();
  });
});
