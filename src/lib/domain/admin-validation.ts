import { z } from "zod";
import {
  normalizeWhatsAppNumber,
  tryNormalizeWhatsAppNumber,
} from "@/lib/domain/order";
import {
  ORDER_STATUSES,
  PROMO_DISCOUNT_TYPES,
  TESTIMONIAL_STATUSES,
} from "@/types/domain";

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeAssetOrHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  return isSafeHttpUrl(trimmed);
}

const safeHttpUrlSchema = z
  .string()
  .trim()
  .refine(isSafeHttpUrl, "URL harus diawali http:// atau https://");

const safeAssetOrHttpUrlSchema = z
  .string()
  .trim()
  .min(1, "URL gambar wajib diisi")
  .refine(isSafeAssetOrHttpUrl, "URL gambar tidak valid");

export const adminOrderPatchSchema = z.object({
  action: z.enum([
    "update_status",
    "update_details",
    "reactivate",
    "deactivate_link",
  ]),
  statusOrder: z.enum(ORDER_STATUSES).optional(),
  catatanAdmin: z.string().trim().max(2000).optional(),
  linkUndanganFinal: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || isSafeHttpUrl(val),
      "Link undangan final harus diawali http:// atau https://",
    ),
});

export const adminVerifyPaymentSchema = z.object({
  statusVerifikasi: z.enum(["terverifikasi", "ditolak"]),
  catatanAdmin: z.string().trim().max(1000).default(""),
});

export const adminTemplateCreateSchema = z.object({
  nama: z.string().trim().min(1, "Nama theme wajib diisi").max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  kategori: z.string().trim().min(1).max(80).default("Undangan Digital Web"),
  deskripsi: z.string().trim().max(1000).default(""),
  gambarPreview: safeAssetOrHttpUrlSchema,
  linkDemo: safeHttpUrlSchema,
  fitur: z.array(z.string().trim().min(1).max(120)).default([]),
  badge: z
    .string()
    .trim()
    .max(40)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  statusAktif: z.boolean().default(true),
  urutanTampil: z.number().int().min(0).max(9999).default(0),
});

export const adminTemplatePatchSchema = adminTemplateCreateSchema.partial();

export const adminPromoSchema = z
  .object({
    namaCampaign: z.string().trim().min(1, "Nama campaign wajib diisi").max(120),
    kode: z
      .string()
      .trim()
      .max(40)
      .nullable()
      .optional()
      .transform((v) => (v && v.length > 0 ? v.toUpperCase() : null)),
    deskripsi: z.string().trim().max(500).default(""),
    jenisPotongan: z.enum(PROMO_DISCOUNT_TYPES),
    nilaiPotongan: z.number().int().positive("Nilai potongan harus > 0"),
    kuota: z
      .number()
      .int()
      .positive("Kuota harus > 0")
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    berlakuDari: z.string().trim().min(1, "Tanggal mulai wajib diisi"),
    berlakuSampai: z.string().trim().min(1, "Tanggal selesai wajib diisi"),
    statusAktif: z.boolean().default(false),
    setAsStorefrontActive: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.jenisPotongan === "persen" && data.nilaiPotongan > 100) {
      ctx.addIssue({
        code: "custom",
        path: ["nilaiPotongan"],
        message: "Potongan persen maksimal 100",
      });
    }
    const start = new Date(data.berlakuDari).getTime();
    const end = new Date(data.berlakuSampai).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
      ctx.addIssue({
        code: "custom",
        path: ["berlakuSampai"],
        message: "Periode selesai harus setelah tanggal mulai",
      });
    }
  });

export const adminPromoPatchSchema = z.object({
  namaCampaign: z.string().trim().min(1).max(120).optional(),
  kode: z
    .string()
    .trim()
    .max(40)
    .nullable()
    .optional()
    .transform((v) => (v === undefined ? undefined : v && v.length > 0 ? v.toUpperCase() : null)),
  deskripsi: z.string().trim().max(500).optional(),
  jenisPotongan: z.enum(PROMO_DISCOUNT_TYPES).optional(),
  nilaiPotongan: z.number().int().positive().optional(),
  kuota: z.number().int().positive().nullable().optional(),
  berlakuDari: z.string().trim().min(1).optional(),
  berlakuSampai: z.string().trim().min(1).optional(),
  statusAktif: z.boolean().optional(),
  setAsStorefrontActive: z.boolean().optional(),
});

export const adminTestimonialPatchSchema = z
  .object({
    statusModerasi: z.enum(TESTIMONIAL_STATUSES).optional(),
    urutanTampil: z.number().int().min(0).max(9999).optional(),
  })
  .strict();

export const adminContentSettingsSchema = z.object({
  hargaNormal: z.number().int().min(0, "Harga harus >= 0").max(100000000),
  teksLanding: z.object({
    heroBadge: z.string().trim().min(1).max(80),
    heroTitle: z.string().trim().min(1).max(120),
    heroSubtitle: z.string().trim().min(1).max(320),
    trustStrip: z.string().trim().min(1).max(240),
    introText: z.string().trim().min(1).max(600),
    ctaEndTitle: z.string().trim().min(1).max(120),
    ctaEndSubtitle: z.string().trim().min(1).max(240),
  }),
  teksFaq: z
    .array(
      z.object({
        pertanyaan: z.string().trim().min(1).max(200),
        jawaban: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20),
});

export const adminSiteSettingsSchema = z.object({
  nomorWhatsAppOrder: z
    .string()
    .trim()
    .refine(
      (v) => tryNormalizeWhatsAppNumber(v) !== null,
      "Nomor WhatsApp tidak valid",
    )
    .transform((v) => normalizeWhatsAppNumber(v)),
  qrisImageUrl: safeAssetOrHttpUrlSchema,
  petunjukPembayaran: z.string().trim().min(1).max(500),
  kontakFooter: z.object({
    whatsapp: z.string().trim().min(1).max(40),
    gmail: z.string().trim().toLowerCase().pipe(z.email()),
    instagram: z.string().trim().min(1).max(60),
    facebook: z.object({
      label: z.string().trim().min(1).max(80),
      url: safeHttpUrlSchema,
    }),
    threads: z.string().trim().min(1).max(60),
  }),
});

export const adminPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak cocok",
  });

export const adminMediaPartnerCreateSchema = z.object({
  nama: z.string().trim().min(1, "Nama partner wajib diisi").max(100),
  logoUrl: safeAssetOrHttpUrlSchema,
  linkUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (v) => v === null || isSafeHttpUrl(v),
      "Link partner harus diawali http:// atau https://",
    ),
  kategori: z
    .string()
    .trim()
    .max(40)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  urutanTampil: z.number().int().min(0).max(9999).default(0),
  statusAktif: z.boolean().default(true),
});

export const adminMediaPartnerPatchSchema = adminMediaPartnerCreateSchema.partial();

export const ADMIN_UPLOAD_RULES = {
  "template-covers": {
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"] as const,
  },
  "site-assets": {
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  },
} as const;
