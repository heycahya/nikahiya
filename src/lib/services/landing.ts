import "server-only";
import {
  calculatePromoDiscount,
  DEFAULT_GLOBAL_PRICE_IDR,
  formatRupiah,
  isPromoCurrentlyActive,
  type PromoRule,
} from "@/lib/domain/pricing";
import { getActiveCatalogTemplates, type CatalogTemplateItem } from "@/lib/services/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";
import type {
  ApprovedTestimonialPublicRow,
  PromoCodeRow,
  SiteSettingRow,
} from "@/types/database";
import type { PromoDiscountType } from "@/types/domain";

export interface ActivePublicCampaign {
  readonly id: string;
  readonly namaCampaign: string;
  readonly deskripsi: string;
  readonly jenisPotongan: PromoDiscountType;
  readonly nilaiPotongan: number;
  readonly kode: string | null;
  readonly potonganPromo: number;
  readonly hargaSetelahDiskon: number;
  readonly labelDiskon: string;
}

export interface ApprovedPublicTestimonial {
  readonly id: string;
  readonly templateId: string;
  readonly templateNama: string;
  readonly rating: number;
  readonly ulasan: string;
  readonly namaTampilan: string;
  readonly urutanTampil: number;
  readonly dibuatPada: string;
}

export interface FaqItem {
  readonly pertanyaan: string;
  readonly jawaban: string;
}

export interface LandingCopy {
  readonly heroBadge: string;
  readonly heroTitle: string;
  readonly heroSubtitle: string;
  readonly trustStrip: string;
  readonly introText: string;
  readonly ctaEndTitle: string;
  readonly ctaEndSubtitle: string;
}

export interface LandingPageData {
  readonly hargaNormal: number;
  readonly nomorWhatsAppOrder: string;
  readonly activeCampaign: ActivePublicCampaign | null;
  readonly templates: readonly CatalogTemplateItem[];
  readonly testimonials: readonly ApprovedPublicTestimonial[];
  readonly faqItems: readonly FaqItem[];
  readonly landingCopy: LandingCopy;
}

export const DEFAULT_WHATSAPP_ORDER = "6287723143269";

export const DEFAULT_LANDING_COPY: LandingCopy = {
  heroBadge: "Dibuat Khusus Untuk Kamu",
  heroTitle: "Bantu Sambut Tamu Sebelum Datang",
  heroSubtitle:
    "Kami buatkan undangan digital premium dengan nama tamu personal dan RSVP real-time, siap 2x24 jam setelah data lengkap, maks. 2 revisi.",
  trustStrip:
    "2x24 jam setelah data lengkap · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar via QRIS",
  introText:
    "Undangan itu salam pertama ke tamu. Sebelum hari H, sebelum mereka datang, yang mereka buka duluan adalah link dari kalian. Di Nikahiya, tamu yang buka link itu disambut pakai namanya sendiri. Tanggal, lokasi, RSVP, galeri, dan musik sudah ada di dalam satu link yang sama.",
  ctaEndTitle: "Siap Disambut Sebelum Datang?",
  ctaEndSubtitle: "Pilih temamu, bayar lunas via QRIS, link jadi 2x24 jam.",
};

export function buildDefaultFaqItems(hargaNormal: number): readonly FaqItem[] {
  return [
    {
      pertanyaan: "Berapa lama undangannya jadi?",
      jawaban:
        "2x24 jam setelah data lengkap diterima dan pembayaran lunas terverifikasi.",
    },
    {
      pertanyaan: "Bayarnya gimana?",
      jawaban:
        "Lunas 100% di awal via QRIS, pas checkout di web. Tidak ada DP, tidak ada cicilan, tidak pakai transfer bank untuk launch ini. Setelah order dibuat, selesaikan pembayaran dalam 1x24 jam, lewat dari itu order otomatis batal. Setelah bayar, upload bukti bayarnya di halaman pembayaran. Status bayar berubah jadi Lunas / Terverifikasi setelah admin cek buktinya.",
    },
    {
      pertanyaan: "Bisa revisi berapa kali?",
      jawaban: "Maksimal 2x per order.",
    },
    {
      pertanyaan: "Data apa saja yang perlu disiapkan?",
      jawaban:
        "Buat checkout, isi form-nya: nama pemesan, nomor WhatsApp, email, nama mempelai wanita, nama mempelai pria, dan tanggal acara. Kode promo diisi kalau ada, catatan boleh diisi kalau ada permintaan khusus. Data lengkap buat pengerjaan dikumpulkan setelah pembayaran terverifikasi.",
    },
    {
      pertanyaan: "Harganya berapa, sudah termasuk apa saja?",
      jawaban: `${formatRupiah(hargaNormal)}, satu harga untuk satu undangan. Sudah termasuk nama tamu personal di cover, RSVP real-time, revisi maksimal 2x, dan link undangan aktif 1 tahun sejak tanggal acara. Bayar lunas via QRIS pas checkout, pengerjaan selesai 2x24 jam setelah data lengkap. Saat ini tidak ada promo yang aktif; kalau nanti ada campaign, info promo dan kode promonya tampil di card produk dan di checkout.`,
    },
  ];
}

function asNonNegativeInt(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : fallback;
}

function asNonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : fallback;
}

export function parseFaqItems(
  raw: unknown,
  hargaNormal: number,
): readonly FaqItem[] {
  if (!Array.isArray(raw)) {
    return buildDefaultFaqItems(hargaNormal);
  }
  const items = raw
    .map((entry): FaqItem | null => {
      if (!entry || typeof entry !== "object") {
        return null;
      }
      const record = entry as Record<string, unknown>;
      const pertanyaan =
        typeof record.pertanyaan === "string" ? record.pertanyaan.trim() : "";
      const jawaban =
        typeof record.jawaban === "string" ? record.jawaban.trim() : "";
      if (!pertanyaan || !jawaban) {
        return null;
      }
      return { pertanyaan, jawaban };
    })
    .filter((item): item is FaqItem => item !== null);

  return items.length > 0 ? items : buildDefaultFaqItems(hargaNormal);
}

export function parseLandingCopy(raw: unknown): LandingCopy {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_LANDING_COPY;
  }
  const record = raw as Record<string, unknown>;
  return {
    heroBadge: asNonEmptyString(record.heroBadge, DEFAULT_LANDING_COPY.heroBadge),
    heroTitle: asNonEmptyString(record.heroTitle, DEFAULT_LANDING_COPY.heroTitle),
    heroSubtitle: asNonEmptyString(
      record.heroSubtitle,
      DEFAULT_LANDING_COPY.heroSubtitle,
    ),
    trustStrip: asNonEmptyString(
      record.trustStrip,
      DEFAULT_LANDING_COPY.trustStrip,
    ),
    introText: asNonEmptyString(record.introText, DEFAULT_LANDING_COPY.introText),
    ctaEndTitle: asNonEmptyString(
      record.ctaEndTitle,
      DEFAULT_LANDING_COPY.ctaEndTitle,
    ),
    ctaEndSubtitle: asNonEmptyString(
      record.ctaEndSubtitle,
      DEFAULT_LANDING_COPY.ctaEndSubtitle,
    ),
  };
}

export function resolveActiveCampaign(
  promo: PromoCodeRow | null,
  hargaNormal: number,
  now: Date = new Date(),
): ActivePublicCampaign | null {
  if (!promo) {
    return null;
  }
  const rule: PromoRule = {
    id: promo.id,
    kode: promo.kode,
    jenisPotongan: promo.jenis_potongan,
    nilaiPotongan: promo.nilai_potongan,
    kuota: promo.kuota,
    kuotaTerpakai: promo.kuota_terpakai,
    berlakuDari: promo.berlaku_dari,
    berlakuSampai: promo.berlaku_sampai,
    statusAktif: promo.status_aktif,
  };
  if (!isPromoCurrentlyActive(rule, now)) {
    return null;
  }
  const potonganPromo = calculatePromoDiscount(hargaNormal, rule);
  const hargaSetelahDiskon = hargaNormal - potonganPromo;
  const labelDiskon =
    rule.jenisPotongan === "persen"
      ? `Hemat ${rule.nilaiPotongan}%`
      : `Hemat ${formatRupiah(potonganPromo)}`;

  return {
    id: promo.id,
    namaCampaign: promo.nama_campaign,
    deskripsi: promo.deskripsi,
    jenisPotongan: promo.jenis_potongan,
    nilaiPotongan: promo.nilai_potongan,
    kode:
      typeof promo.kode === "string" && promo.kode.trim().length > 0
        ? promo.kode.trim().toUpperCase()
        : null,
    potonganPromo,
    hargaSetelahDiskon,
    labelDiskon,
  };
}

function mapApprovedTestimonials(
  rows: readonly ApprovedTestimonialPublicRow[],
): readonly ApprovedPublicTestimonial[] {
  return rows.map((row) => ({
    id: row.id,
    templateId: row.template_id,
    templateNama: row.template_nama,
    rating: row.rating,
    ulasan: row.ulasan,
    namaTampilan: row.nama_tampilan,
    urutanTampil: row.urutan_tampil,
    dibuatPada: row.dibuat_pada,
  }));
}

export async function fetchActiveCampaign(
  campaignId: string | null,
  hargaNormal: number,
): Promise<ActivePublicCampaign | null> {
  if (!campaignId) {
    return null;
  }
  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from("promo_codes")
      .select(
        "id, nama_campaign, kode, deskripsi, jenis_potongan, nilai_potongan, kuota, kuota_terpakai, berlaku_dari, berlaku_sampai, status_aktif, dibuat_pada, diubah_pada",
      )
      .eq("id", campaignId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }
    return resolveActiveCampaign(data as PromoCodeRow, hargaNormal);
  } catch (error) {
    console.error("Gagal memuat campaign aktif", {
      message: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function getLandingPageData(): Promise<LandingPageData> {
  if (!isSupabaseConfigured()) {
    return {
      hargaNormal: DEFAULT_GLOBAL_PRICE_IDR,
      nomorWhatsAppOrder: DEFAULT_WHATSAPP_ORDER,
      activeCampaign: null,
      templates: [],
      testimonials: [],
      faqItems: buildDefaultFaqItems(DEFAULT_GLOBAL_PRICE_IDR),
      landingCopy: DEFAULT_LANDING_COPY,
    };
  }

  const supabase = createPublicClient();
  const [settingsRes, templates, testimonialsRes] = await Promise.all([
    supabase
      .from("site_settings")
      .select("kunci, nilai, diubah_pada")
      .in("kunci", [
        "harga_normal",
        "campaign_aktif_id",
        "nomor_whatsapp_order",
        "teks_faq",
        "teks_landing",
      ]),
    getActiveCatalogTemplates(),
    supabase
      .from("approved_testimonials_public")
      .select(
        "id, template_id, template_nama, rating, ulasan, nama_tampilan, urutan_tampil, dibuat_pada",
      ),
  ]);

  if (settingsRes.error) {
    console.error("Gagal membaca site_settings landing", {
      message: settingsRes.error.message,
    });
  }
  if (testimonialsRes.error) {
    console.error("Gagal membaca approved_testimonials_public", {
      message: testimonialsRes.error.message,
    });
  }

  const settingsMap = new Map(
    ((settingsRes.data ?? []) as SiteSettingRow[]).map((row) => [
      row.kunci,
      row.nilai,
    ]),
  );

  const hargaNormal = asNonNegativeInt(
    settingsMap.get("harga_normal"),
    DEFAULT_GLOBAL_PRICE_IDR,
  );
  const nomorWhatsAppOrder = asNonEmptyString(
    settingsMap.get("nomor_whatsapp_order"),
    DEFAULT_WHATSAPP_ORDER,
  );
  const rawCampaignId = settingsMap.get("campaign_aktif_id");
  const campaignId =
    typeof rawCampaignId === "string" && rawCampaignId.trim().length > 0
      ? rawCampaignId.trim()
      : null;

  const activeCampaign = await fetchActiveCampaign(campaignId, hargaNormal);
  const testimonials =
    !testimonialsRes.error && testimonialsRes.data
      ? mapApprovedTestimonials(
          testimonialsRes.data as ApprovedTestimonialPublicRow[],
        )
      : [];

  return {
    hargaNormal,
    nomorWhatsAppOrder,
    activeCampaign,
    templates,
    testimonials,
    faqItems: parseFaqItems(settingsMap.get("teks_faq"), hargaNormal),
    landingCopy: parseLandingCopy(settingsMap.get("teks_landing")),
  };
}
