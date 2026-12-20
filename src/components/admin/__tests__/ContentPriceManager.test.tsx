import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentPriceManager } from "../ContentPriceManager";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe("ContentPriceManager", () => {
  it("renders global price editor, active campaign status, and save button", () => {
    render(
      <ContentPriceManager
        initial={{
          hargaNormal: 219000,
          teksLanding: {
            heroBadge: "Dibuat Khusus Untuk Kamu",
            heroTitle: "Bantu Sambut Tamu Sebelum Datang",
            heroSubtitle: "Sub",
            trustStrip: "Trust",
            introText: "Intro",
            ctaEndTitle: "CTA",
            ctaEndSubtitle: "Sub CTA",
          },
          teksFaq: [{ pertanyaan: "Tanya?", jawaban: "Jawab." }],
          activeCampaignName: null,
        }}
      />,
    );

    expect(screen.getByLabelText("Harga Global (Rp)")).toHaveValue(219000);
    expect(screen.getByText("Tidak ada campaign aktif.")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Simpan Perubahan" }),
    ).toBeInTheDocument();
  });
});
