import type { PromoDiscountType } from "@/types/domain";

export const DEFAULT_GLOBAL_PRICE_IDR = 219000;

export const PROMO_SUCCESS_MESSAGE =
  "Kode promo dipakai. Total bayar sudah dipotong.";
export const PROMO_FAILURE_MESSAGE =
  "Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya.";

export interface PromoRule {
  readonly id: string;
  readonly kode: string | null;
  readonly jenisPotongan: PromoDiscountType;
  readonly nilaiPotongan: number;
  readonly kuota: number | null;
  readonly kuotaTerpakai: number;
  readonly berlakuDari: Date | string;
  readonly berlakuSampai: Date | string;
  readonly statusAktif: boolean;
}

export type PromoValidationResult =
  | { readonly valid: true; readonly message: string }
  | { readonly valid: false; readonly message: string };

export interface OrderPricingInput {
  readonly basePrice: number;
  readonly promo?: PromoRule | null;
  readonly inputCode?: string | null;
  readonly now?: Date;
}

export interface OrderPricing {
  readonly hargaAwal: number;
  readonly potonganPromo: number;
  readonly totalHarga: number;
  readonly totalBayar: number;
  readonly promoId: string | null;
  readonly promoMessage: string | null;
}

export interface ProductRatingSummary {
  readonly average: number;
  readonly count: number;
}

function assertValidAmount(amount: number, label: string): void {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new RangeError(`${label} harus bilangan bulat >= 0`);
  }
}

export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError("Nominal rupiah harus angka >= 0");
  }
  const digits = Math.round(amount).toString();
  return `Rp${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function normalizePromoCode(
  code: string | null | undefined,
): string | null {
  const normalized = code?.trim().toUpperCase() ?? "";
  return normalized.length > 0 ? normalized : null;
}

export function isPromoCurrentlyActive(
  promo: PromoRule,
  now: Date = new Date(),
): boolean {
  const start = new Date(promo.berlakuDari).getTime();
  const end = new Date(promo.berlakuSampai).getTime();
  const current = now.getTime();
  const hasQuota = promo.kuota === null || promo.kuotaTerpakai < promo.kuota;
  return (
    promo.statusAktif && current >= start && current <= end && hasQuota
  );
}

export function validatePromo(
  promo: PromoRule | null | undefined,
  inputCode: string | null | undefined,
  now: Date = new Date(),
): PromoValidationResult {
  const failure = { valid: false, message: PROMO_FAILURE_MESSAGE } as const;
  if (!promo) {
    return failure;
  }

  const normalizedInput = normalizePromoCode(inputCode);
  const normalizedPromoCode = normalizePromoCode(promo.kode);

  if (normalizedPromoCode !== normalizedInput) {
    return failure;
  }
  if (!isPromoCurrentlyActive(promo, now)) {
    return failure;
  }
  return { valid: true, message: PROMO_SUCCESS_MESSAGE };
}

export function calculatePromoDiscount(
  basePrice: number,
  promo: Pick<PromoRule, "jenisPotongan" | "nilaiPotongan">,
): number {
  assertValidAmount(basePrice, "Harga");
  const value = Math.max(0, promo.nilaiPotongan);
  const raw =
    promo.jenisPotongan === "nominal"
      ? value
      : Math.round((basePrice * value) / 100);
  return Math.min(Math.max(0, raw), basePrice);
}

export function calculateOrderPricing({
  basePrice,
  promo = null,
  inputCode = null,
  now = new Date(),
}: OrderPricingInput): OrderPricing {
  assertValidAmount(basePrice, "Harga");

  const hasInputCode = normalizePromoCode(inputCode) !== null;
  const noDiscount = {
    hargaAwal: basePrice,
    potonganPromo: 0,
    totalHarga: basePrice,
    totalBayar: basePrice,
    promoId: null,
  };

  if (!promo) {
    return {
      ...noDiscount,
      promoMessage: hasInputCode ? PROMO_FAILURE_MESSAGE : null,
    };
  }

  const validation = validatePromo(promo, inputCode, now);
  if (!validation.valid) {
    return {
      ...noDiscount,
      promoMessage: hasInputCode ? validation.message : null,
    };
  }

  const potonganPromo = calculatePromoDiscount(basePrice, promo);
  return {
    hargaAwal: basePrice,
    potonganPromo,
    totalHarga: basePrice,
    totalBayar: basePrice - potonganPromo,
    promoId: promo.id,
    promoMessage: hasInputCode ? validation.message : null,
  };
}

export function roundToNearestHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

export function calculateProductRatingSummary(
  ratings: readonly number[],
): ProductRatingSummary | null {
  const valid = ratings.filter(
    (rating) => Number.isInteger(rating) && rating >= 1 && rating <= 5,
  );
  if (valid.length === 0) {
    return null;
  }
  const sum = valid.reduce((total, rating) => total + rating, 0);
  return {
    average: roundToNearestHalf(sum / valid.length),
    count: valid.length,
  };
}
