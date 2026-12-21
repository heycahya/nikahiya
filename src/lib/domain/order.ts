import { z } from "zod";
import type {
  OrderStatus,
  PaymentStatus,
  TestimonialStatus,
} from "@/types/domain";

export const PAYMENT_WINDOW_HOURS = 24;
export const MAX_REVISIONS_PER_ORDER = 2;
export const INVITATION_ACTIVE_YEARS = 1;
export const TESTIMONIAL_MAX_LENGTH = 300;
export const DISPLAY_NAME_MAX_LENGTH = 80;

export const ORDER_CODE_PATTERN = /^NKH-\d{4}-\d{4,}$/;
export const TRACKING_TOKEN_PATTERN = /^[a-f0-9]{32}$/;

const HOUR_IN_MS = 60 * 60 * 1000;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TEMPLATE_SLUG_PATTERN = /^[a-z0-9-]+$/;
const WHATSAPP_MIN_DIGITS = 10;
const WHATSAPP_MAX_DIGITS = 15;

export function getJakartaYear(date: Date = new Date()): number {
  const year = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
  }).format(date);
  return Number.parseInt(year, 10);
}

export function formatOrderCode(year: number, sequence: number): string {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    throw new RangeError("Tahun kode order harus 4 digit");
  }
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new RangeError("Nomor urut kode order harus >= 1");
  }
  return `NKH-${year}-${String(sequence).padStart(4, "0")}`;
}

export function isValidOrderCode(value: string): boolean {
  return ORDER_CODE_PATTERN.test(value);
}

export function formatInvoiceNumber(kodeOrder: string): string {
  if (!isValidOrderCode(kodeOrder)) {
    throw new Error("Format kode order tidak valid");
  }
  return `INV/${kodeOrder}`;
}

export function calculatePaymentDeadline(createdAt: Date): Date {
  return new Date(createdAt.getTime() + PAYMENT_WINDOW_HOURS * HOUR_IN_MS);
}

export interface PaymentExpiryCandidate {
  readonly status_order: OrderStatus;
  readonly status_pembayaran: PaymentStatus;
  readonly batas_bayar: string | Date;
}

export function isOrderPaymentExpired(
  order: PaymentExpiryCandidate,
  now: Date = new Date(),
): boolean {
  const awaitingPayment =
    order.status_pembayaran === "menunggu_pembayaran" ||
    order.status_pembayaran === "bukti_ditolak";
  return (
    order.status_order === "baru" &&
    awaitingPayment &&
    new Date(order.batas_bayar).getTime() < now.getTime()
  );
}

export function parseIsoDate(value: string): Date | null {
  if (!ISO_DATE_PATTERN.test(value)) {
    return null;
  }
  const [year, month, day] = value.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const date = new Date(Date.UTC(year, month - 1, day));
  const matches =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
  return matches ? date : null;
}

export function calculateInvitationActiveUntil(eventDate: Date | string): Date {
  const date =
    typeof eventDate === "string" ? parseIsoDate(eventDate) : eventDate;
  if (!date || Number.isNaN(date.getTime())) {
    throw new Error("Tanggal acara tidak valid");
  }
  const year = date.getUTCFullYear() + INVITATION_ACTIVE_YEARS;
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, lastDayOfMonth)));
}

export function tryNormalizeWhatsAppNumber(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (digits.startsWith("8")) {
    digits = `62${digits}`;
  }
  if (
    digits.length < WHATSAPP_MIN_DIGITS ||
    digits.length > WHATSAPP_MAX_DIGITS
  ) {
    return null;
  }
  return digits;
}

export function normalizeWhatsAppNumber(input: string): string {
  const normalized = tryNormalizeWhatsAppNumber(input);
  if (!normalized) {
    throw new Error("Nomor WhatsApp tidak valid");
  }
  return normalized;
}

function isOptionalSafeUrl(value: string): boolean {
  if (value.trim().length === 0) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const optionalShortText = (max = 120) =>
  z.string().trim().max(max).optional().default("");

const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .default("")
  .refine(isOptionalSafeUrl, "Link harus diawali http:// atau https://");

export const detailMempelaiAcaraSchema = z.object({
  namaOrangTuaWanita: optionalShortText(180),
  anakKeWanita: optionalShortText(60),
  igWanita: optionalShortText(80),
  namaOrangTuaPria: optionalShortText(180),
  anakKePria: optionalShortText(60),
  igPria: optionalShortText(80),
  detailAkad: optionalShortText(400),
  mapsAkadUrl: optionalSafeUrlSchema,
  detailResepsi: optionalShortText(400),
  mapsResepsiUrl: optionalSafeUrlSchema,
  linkFoto: optionalSafeUrlSchema,
  linkMusik: optionalSafeUrlSchema,
});

export type DetailMempelaiAcara = z.infer<typeof detailMempelaiAcaraSchema>;

export const amplopDigitalItemSchema = z.object({
  penyedia: z.string().trim().min(1, "Nama bank / e-wallet wajib diisi").max(60),
  nomorTujuan: z.string().trim().min(4, "Nomor tujuan wajib diisi").max(60),
  atasNama: z.string().trim().min(1, "Atas nama wajib diisi").max(120),
});

export const amplopDigitalTamuSchema = z.object({
  daftarAkun: z.array(amplopDigitalItemSchema).max(5).default([]),
  alamatKadoFisik: optionalShortText(400),
});

export type AmplopDigitalTamu = z.infer<typeof amplopDigitalTamuSchema>;

export const FORBIDDEN_CHECKOUT_GIFT_KEYS = [
  "amplopDigital",
  "amplopDigitalTamu",
  "amplop_digital_tamu",
  "digitalGift",
  "rekening",
  "rekeningTamu",
] as const;

export function hasForbiddenCheckoutGiftField(rawInput: unknown): boolean {
  if (!rawInput || typeof rawInput !== "object") return false;
  const record = rawInput as Record<string, unknown>;
  return FORBIDDEN_CHECKOUT_GIFT_KEYS.some((key) => key in record);
}

export const checkoutInputSchema = z.object({
  namaPemesan: z
    .string()
    .trim()
    .min(1, "Nama Pemesan wajib diisi")
    .max(120, "Nama Pemesan terlalu panjang"),
  nomorWhatsApp: z
    .string()
    .trim()
    .refine(
      (value) => tryNormalizeWhatsAppNumber(value) !== null,
      "Nomor WhatsApp tidak valid",
    ),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Email tidak valid")),
  namaMempelaiWanita: z
    .string()
    .trim()
    .min(1, "Nama lengkap Mempelai Wanita wajib diisi")
    .max(120, "Nama Mempelai Wanita terlalu panjang"),
  namaPanggilanWanita: z
    .string()
    .trim()
    .min(1, "Nama panggilan Mempelai Wanita wajib diisi")
    .max(60, "Nama panggilan Mempelai Wanita terlalu panjang"),
  namaMempelaiPria: z
    .string()
    .trim()
    .min(1, "Nama lengkap Mempelai Pria wajib diisi")
    .max(120, "Nama Mempelai Pria terlalu panjang"),
  namaPanggilanPria: z
    .string()
    .trim()
    .min(1, "Nama panggilan Mempelai Pria wajib diisi")
    .max(60, "Nama panggilan Mempelai Pria terlalu panjang"),
  tanggalAcara: z
    .string()
    .trim()
    .refine(
      (value) => parseIsoDate(value) !== null,
      "Tanggal Acara tidak valid",
    ),
  jamAcara: z
    .string()
    .trim()
    .min(1, "Jam acara wajib diisi")
    .max(80, "Jam acara terlalu panjang"),
  namaLokasi: z
    .string()
    .trim()
    .min(1, "Nama lokasi acara wajib diisi")
    .max(160, "Nama lokasi terlalu panjang"),
  kotaAcara: z
    .string()
    .trim()
    .min(1, "Kota acara wajib diisi")
    .max(80, "Kota acara terlalu panjang"),
  templateSlug: z
    .string()
    .trim()
    .regex(TEMPLATE_SLUG_PATTERN, "Tema tidak valid"),
  kodePromo: z
    .string()
    .trim()
    .max(40, "Kode promo terlalu panjang")
    .optional()
    .transform((value) => (value ? value.toUpperCase() : undefined)),
  catatan: z
    .string()
    .trim()
    .max(1000, "Catatan terlalu panjang")
    .default(""),
  detailMempelaiAcara: detailMempelaiAcaraSchema.optional(),
});

export const orderSupplementaryDetailsSchema = z.object({
  detailMempelaiAcara: detailMempelaiAcaraSchema.default({
    namaOrangTuaWanita: "",
    anakKeWanita: "",
    igWanita: "",
    namaOrangTuaPria: "",
    anakKePria: "",
    igPria: "",
    detailAkad: "",
    mapsAkadUrl: "",
    detailResepsi: "",
    mapsResepsiUrl: "",
    linkFoto: "",
    linkMusik: "",
  }),
  amplopDigitalTamu: amplopDigitalTamuSchema.optional(),
});

export type CheckoutInput = z.infer<typeof checkoutInputSchema>;

export const testimonialInputSchema = z.object({
  rating: z
    .number()
    .int("Rating harus bilangan bulat")
    .min(1, "Rating minimal 1")
    .max(5, "Rating maksimal 5"),
  ulasan: z
    .string()
    .trim()
    .min(1, "Ulasan wajib diisi")
    .max(TESTIMONIAL_MAX_LENGTH, "Ulasan maksimal 300 karakter"),
  namaTampilan: z
    .string()
    .trim()
    .min(1, "Nama yang ditampilkan wajib diisi")
    .max(DISPLAY_NAME_MAX_LENGTH, "Nama yang ditampilkan terlalu panjang"),
});

export type TestimonialInput = z.infer<typeof testimonialInputSchema>;

export function canCustomerSubmitOrEditTestimonial(
  orderStatus: OrderStatus,
  existingStatus: TestimonialStatus | null,
): boolean {
  return (
    orderStatus === "selesai" &&
    (existingStatus === null || existingStatus === "menunggu_persetujuan")
  );
}
