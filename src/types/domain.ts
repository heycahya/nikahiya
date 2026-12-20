export const ORDER_STATUSES = [
  "baru",
  "dikerjakan",
  "revisi",
  "selesai",
  "batal",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Readonly<Record<OrderStatus, string>> = {
  baru: "Baru",
  dikerjakan: "Dikerjakan",
  revisi: "Revisi",
  selesai: "Selesai",
  batal: "Batal",
};

export const PAYMENT_STATUSES = [
  "menunggu_pembayaran",
  "bukti_diunggah",
  "lunas_terverifikasi",
  "bukti_ditolak",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Readonly<Record<PaymentStatus, string>> = {
  menunggu_pembayaran: "Menunggu Pembayaran",
  bukti_diunggah: "Bukti Diunggah",
  lunas_terverifikasi: "Lunas / Terverifikasi",
  bukti_ditolak: "Bukti Ditolak",
};

export const PAYMENT_VERIFICATION_STATUSES = [
  "menunggu",
  "terverifikasi",
  "ditolak",
] as const;
export type PaymentVerificationStatus =
  (typeof PAYMENT_VERIFICATION_STATUSES)[number];

export const TESTIMONIAL_STATUSES = [
  "menunggu_persetujuan",
  "disetujui",
  "ditolak",
  "disembunyikan",
] as const;
export type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number];

export const TESTIMONIAL_STATUS_LABELS: Readonly<
  Record<TestimonialStatus, string>
> = {
  menunggu_persetujuan: "Menunggu Persetujuan",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  disembunyikan: "Disembunyikan",
};

export const PROMO_DISCOUNT_TYPES = ["nominal", "persen"] as const;
export type PromoDiscountType = (typeof PROMO_DISCOUNT_TYPES)[number];

export const ORDER_SOURCES = ["web", "manual_whatsapp"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

const PAID_WORK_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "dikerjakan",
  "revisi",
  "selesai",
]);

const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  baru: ["dikerjakan", "batal"],
  dikerjakan: ["revisi", "selesai", "batal"],
  revisi: ["dikerjakan", "selesai", "batal"],
  selesai: [],
  batal: ["baru"],
};

const PAYMENT_STATUS_TRANSITIONS: Readonly<
  Record<PaymentStatus, readonly PaymentStatus[]>
> = {
  menunggu_pembayaran: ["bukti_diunggah"],
  bukti_diunggah: ["lunas_terverifikasi", "bukti_ditolak"],
  bukti_ditolak: ["bukti_diunggah"],
  lunas_terverifikasi: [],
};

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUSES as readonly string[]).includes(value)
  );
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_STATUSES as readonly string[]).includes(value)
  );
}

export function isTestimonialStatus(
  value: unknown,
): value is TestimonialStatus {
  return (
    typeof value === "string" &&
    (TESTIMONIAL_STATUSES as readonly string[]).includes(value)
  );
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
  paymentStatus: PaymentStatus,
): boolean {
  if (!ORDER_STATUS_TRANSITIONS[from].includes(to)) {
    return false;
  }
  if (PAID_WORK_STATUSES.has(to)) {
    return paymentStatus === "lunas_terverifikasi";
  }
  return true;
}

export function canTransitionPaymentStatus(
  from: PaymentStatus,
  to: PaymentStatus,
): boolean {
  return PAYMENT_STATUS_TRANSITIONS[from].includes(to);
}
