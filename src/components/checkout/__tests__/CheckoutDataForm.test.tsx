import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ImgHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutDataForm } from "../CheckoutDataForm";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}));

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

const template = {
  id: "tpl-1",
  nama: "Azure Modern",
  slug: "01-azure-modern",
  kategori: "Undangan Digital Web",
  deskripsi: "Deskripsi",
  gambarPreview: "/assets/images/og-social-card.png",
  linkDemo: "https://nikahiya-template-1.pages.dev",
  fitur: [],
  badge: null,
  urutanTampil: 1,
  rating: null,
};

describe("CheckoutDataForm", () => {
  beforeEach(() => {
    pushMock.mockReset();
    vi.restoreAllMocks();
  });

  it("renders all required fields, read-only theme, no DP/rekening copy, and applies promo server-side", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            valid: true,
            message: "Kode promo dipakai. Total bayar sudah dipotong.",
            kode: "TESTPROMO",
            namaCampaign: "Campaign Uji",
            hargaAwal: 219000,
            potonganPromo: 19000,
            totalBayar: 200000,
          },
        }),
        { status: 200 },
      ),
    );

    render(
      <CheckoutDataForm
        template={template}
        hargaNormal={219000}
        autoCampaign={null}
      />,
    );

    expect(screen.getByText("Azure Modern")).toBeInTheDocument();
    expect(screen.getAllByText("Rp219.000").length).toBeGreaterThanOrEqual(1);
    expect(document.body.textContent?.toLowerCase()).not.toContain("rekening");
    expect(document.body.textContent?.toLowerCase()).not.toContain("midtrans");
    expect(document.body.textContent?.toLowerCase()).not.toContain("cicilan");

    const promoInput = screen.getByLabelText(/Kode Promo/i);
    expect(promoInput).not.toHaveAttribute("placeholder");
    fireEvent.change(promoInput, { target: { value: "TESTPROMO" } });
    fireEvent.click(screen.getByRole("button", { name: "Pakai Kode" }));

    await waitFor(() => {
      expect(
        screen.getByText("Kode promo dipakai. Total bayar sudah dipotong."),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("-Rp19.000")).toBeInTheDocument();
    expect(screen.getByText("Rp200.000")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/checkout/validate-promo",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("renders hybrid core required fields and optional collapsible Data Mempelai dan Acara without digital gift", () => {
    render(
      <CheckoutDataForm
        template={template}
        hargaNormal={219000}
        autoCampaign={null}
      />,
    );

    expect(screen.getByLabelText("Nama Panggilan Wanita")).toBeRequired();
    expect(screen.getByLabelText("Nama Panggilan Pria")).toBeRequired();
    expect(screen.getByLabelText("Jam Acara")).toBeRequired();
    expect(screen.getByLabelText("Nama Lokasi")).toBeRequired();
    expect(screen.getByLabelText("Kota")).toBeRequired();

    const accordionBtn = screen.getByRole("button", {
      name: /Data Mempelai dan Acara/i,
    });
    expect(accordionBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(accordionBtn);
    expect(accordionBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Nama Orang Tua Wanita")).toBeInTheDocument();
    expect(screen.getByLabelText("Link Google Maps Akad")).toBeInTheDocument();
    expect(screen.getByLabelText("Link Foto (Google Drive)")).toBeInTheDocument();
    expect(document.body.textContent?.toLowerCase()).not.toContain("amplop");
    expect(document.body.textContent?.toLowerCase()).not.toContain("rekening");
  });
});
