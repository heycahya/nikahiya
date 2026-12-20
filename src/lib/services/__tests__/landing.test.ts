import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { PromoCodeRow } from "@/types/database";
import {
  buildDefaultFaqItems,
  DEFAULT_LANDING_COPY,
  parseFaqItems,
  parseLandingCopy,
  resolveActiveCampaign,
} from "../landing";

const NOW = new Date("2027-01-10T12:00:00Z");

const PROMO_ROW: PromoCodeRow = {
  id: "promo-1",
  nama_campaign: "Campaign Awal Tahun",
  kode: "awal10",
  deskripsi: "Potongan awal tahun",
  jenis_potongan: "persen",
  nilai_potongan: 10,
  kuota: 10,
  kuota_terpakai: 2,
  berlaku_dari: "2027-01-01T00:00:00Z",
  berlaku_sampai: "2027-01-31T23:59:59Z",
  status_aktif: true,
  dibuat_pada: "2027-01-01T00:00:00Z",
  diubah_pada: "2027-01-01T00:00:00Z",
};

describe("landing service helpers", () => {
  it("resolves active campaign pricing only when active, in range, and under quota", () => {
    expect(resolveActiveCampaign(null, 219000, NOW)).toBeNull();
    expect(
      resolveActiveCampaign({ ...PROMO_ROW, status_aktif: false }, 219000, NOW),
    ).toBeNull();
    expect(
      resolveActiveCampaign(
        { ...PROMO_ROW, berlaku_sampai: "2027-01-05T00:00:00Z" },
        219000,
        NOW,
      ),
    ).toBeNull();
    expect(
      resolveActiveCampaign({ ...PROMO_ROW, kuota_terpakai: 10 }, 219000, NOW),
    ).toBeNull();

    expect(resolveActiveCampaign(PROMO_ROW, 219000, NOW)).toEqual({
      id: "promo-1",
      namaCampaign: "Campaign Awal Tahun",
      deskripsi: "Potongan awal tahun",
      jenisPotongan: "persen",
      nilaiPotongan: 10,
      kode: "AWAL10",
      potonganPromo: 21900,
      hargaSetelahDiskon: 197100,
      labelDiskon: "Hemat 10%",
    });

    const nominal = resolveActiveCampaign(
      {
        ...PROMO_ROW,
        kode: null,
        jenis_potongan: "nominal",
        nilai_potongan: 19000,
      },
      219000,
      NOW,
    );
    expect(nominal?.labelDiskon).toBe("Hemat Rp19.000");
    expect(nominal?.hargaSetelahDiskon).toBe(200000);
    expect(nominal?.kode).toBeNull();
  });

  it("parses FAQ items and falls back to 5 official copy.md items with dynamic price", () => {
    const fallback = parseFaqItems(null, 250000);
    expect(fallback).toHaveLength(5);
    expect(fallback[4]?.jawaban).toContain("Rp250.000");

    const custom = parseFaqItems(
      [{ pertanyaan: "Pertanyaan A?", jawaban: "Jawaban A." }],
      219000,
    );
    expect(custom).toEqual([
      { pertanyaan: "Pertanyaan A?", jawaban: "Jawaban A." },
    ]);

    expect(parseFaqItems([{}], 219000)).toEqual(buildDefaultFaqItems(219000));
  });

  it("merges partial landing copy overrides cleanly", () => {
    expect(parseLandingCopy(null)).toEqual(DEFAULT_LANDING_COPY);
    const merged = parseLandingCopy({
      heroTitle: "Judul Baru",
      heroSubtitle: "   ",
    });
    expect(merged.heroTitle).toBe("Judul Baru");
    expect(merged.heroSubtitle).toBe(DEFAULT_LANDING_COPY.heroSubtitle);
  });
});
