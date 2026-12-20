import { describe, expect, it } from "vitest";
import {
  calculateOrderPricing,
  calculateProductRatingSummary,
  calculatePromoDiscount,
  DEFAULT_GLOBAL_PRICE_IDR,
  formatRupiah,
  PROMO_FAILURE_MESSAGE,
  PROMO_SUCCESS_MESSAGE,
  roundToNearestHalf,
  validatePromo,
  type PromoRule,
} from "../pricing";

const BASE_NOW = new Date("2027-01-10T12:00:00Z");

const ACTIVE_NOMINAL_PROMO: PromoRule = {
  id: "promo-1",
  kode: "HEMAT20",
  jenisPotongan: "nominal",
  nilaiPotongan: 20000,
  kuota: 10,
  kuotaTerpakai: 3,
  berlakuDari: "2027-01-01T00:00:00Z",
  berlakuSampai: "2027-01-31T23:59:59Z",
  statusAktif: true,
};

describe("pricing domain logic", () => {
  it("formats global price in Rupiah without space or decimals", () => {
    expect(DEFAULT_GLOBAL_PRICE_IDR).toBe(219000);
    expect(formatRupiah(219000)).toBe("Rp219.000");
    expect(formatRupiah(0)).toBe("Rp0");
    expect(() => formatRupiah(-1)).toThrow(RangeError);
  });

  it("validates nominal promo with case-insensitive trimmed code", () => {
    const result = validatePromo(ACTIVE_NOMINAL_PROMO, "  hemat20  ", BASE_NOW);
    expect(result).toEqual({ valid: true, message: PROMO_SUCCESS_MESSAGE });

    const pricing = calculateOrderPricing({
      basePrice: 219000,
      promo: ACTIVE_NOMINAL_PROMO,
      inputCode: "hemat20",
      now: BASE_NOW,
    });
    expect(pricing).toEqual({
      hargaAwal: 219000,
      potonganPromo: 20000,
      totalHarga: 219000,
      totalBayar: 199000,
      promoId: "promo-1",
      promoMessage: PROMO_SUCCESS_MESSAGE,
    });
  });

  it("applies percentage promo and caps discount at base price", () => {
    const percentPromo: PromoRule = {
      ...ACTIVE_NOMINAL_PROMO,
      id: "promo-2",
      kode: null,
      jenisPotongan: "persen",
      nilaiPotongan: 10,
      kuota: null,
      kuotaTerpakai: 0,
    };

    expect(calculatePromoDiscount(219000, percentPromo)).toBe(21900);
    expect(
      calculatePromoDiscount(50000, {
        jenisPotongan: "nominal",
        nilaiPotongan: 90000,
      }),
    ).toBe(50000);

    const autoPricing = calculateOrderPricing({
      basePrice: 219000,
      promo: percentPromo,
      now: BASE_NOW,
    });
    expect(autoPricing.totalBayar).toBe(197100);
    expect(autoPricing.promoId).toBe("promo-2");
    expect(autoPricing.promoMessage).toBeNull();
  });

  it("rejects inactive, expired, future, full-quota, or mismatched promos", () => {
    expect(
      validatePromo({ ...ACTIVE_NOMINAL_PROMO, statusAktif: false }, "HEMAT20", BASE_NOW),
    ).toEqual({ valid: false, message: PROMO_FAILURE_MESSAGE });

    expect(
      validatePromo(
        { ...ACTIVE_NOMINAL_PROMO, berlakuSampai: "2027-01-09T00:00:00Z" },
        "HEMAT20",
        BASE_NOW,
      ),
    ).toEqual({ valid: false, message: PROMO_FAILURE_MESSAGE });

    expect(
      validatePromo(
        { ...ACTIVE_NOMINAL_PROMO, berlakuDari: "2027-01-15T00:00:00Z" },
        "HEMAT20",
        BASE_NOW,
      ),
    ).toEqual({ valid: false, message: PROMO_FAILURE_MESSAGE });

    expect(
      validatePromo({ ...ACTIVE_NOMINAL_PROMO, kuotaTerpakai: 10 }, "HEMAT20", BASE_NOW),
    ).toEqual({ valid: false, message: PROMO_FAILURE_MESSAGE });

    expect(validatePromo(ACTIVE_NOMINAL_PROMO, "SALAH", BASE_NOW)).toEqual({
      valid: false,
      message: PROMO_FAILURE_MESSAGE,
    });

    expect(
      calculateOrderPricing({
        basePrice: 219000,
        promo: null,
        inputCode: "ADA",
        now: BASE_NOW,
      }),
    ).toEqual({
      hargaAwal: 219000,
      potonganPromo: 0,
      totalHarga: 219000,
      totalBayar: 219000,
      promoId: null,
      promoMessage: PROMO_FAILURE_MESSAGE,
    });

    expect(
      calculateOrderPricing({
        basePrice: 219000,
        promo: { ...ACTIVE_NOMINAL_PROMO, statusAktif: false },
        inputCode: "HEMAT20",
        now: BASE_NOW,
      }).potonganPromo,
    ).toBe(0);
  });

  it("computes product rating summary rounded to nearest 0.5 and null when empty", () => {
    expect(calculateProductRatingSummary([])).toBeNull();
    expect(calculateProductRatingSummary([0, 6, 3.5])).toBeNull();
    expect(roundToNearestHalf(4.24)).toBe(4);
    expect(roundToNearestHalf(4.25)).toBe(4.5);
    expect(calculateProductRatingSummary([5, 4, 4])).toEqual({
      average: 4.5,
      count: 3,
    });
  });
});
