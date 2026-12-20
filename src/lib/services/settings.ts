import "server-only";
import { DEFAULT_GLOBAL_PRICE_IDR } from "@/lib/domain/pricing";
import { createPublicClient } from "@/lib/supabase/server";
import type { SiteSettingRow } from "@/types/database";

export interface PublicSiteSettings {
  readonly hargaNormal: number;
  readonly campaignAktifId: string | null;
  readonly nomorWhatsAppOrder: string;
  readonly qrisImageUrl: string;
  readonly petunjukPembayaran: string;
}

const DEFAULT_PUBLIC_SETTINGS: PublicSiteSettings = {
  hargaNormal: DEFAULT_GLOBAL_PRICE_IDR,
  campaignAktifId: null,
  nomorWhatsAppOrder: "6287723143269",
  qrisImageUrl: "/assets/images/qris-nikahiya.jpg",
  petunjukPembayaran:
    "Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya.",
};

function asSettingsMap(rows: readonly SiteSettingRow[]): Map<string, unknown> {
  return new Map(rows.map((row) => [row.kunci, row.nilai]));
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

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("kunci, nilai, diubah_pada")
    .in("kunci", [
      "harga_normal",
      "campaign_aktif_id",
      "nomor_whatsapp_order",
      "qris_image_url",
      "petunjuk_pembayaran",
    ]);

  if (error || !data) {
    console.error("Gagal membaca site_settings", { message: error?.message });
    return DEFAULT_PUBLIC_SETTINGS;
  }

  const map = asSettingsMap(data as SiteSettingRow[]);
  const rawCampaignId = map.get("campaign_aktif_id");

  return {
    hargaNormal: asNonNegativeInt(
      map.get("harga_normal"),
      DEFAULT_PUBLIC_SETTINGS.hargaNormal,
    ),
    campaignAktifId:
      typeof rawCampaignId === "string" && rawCampaignId.trim().length > 0
        ? rawCampaignId.trim()
        : null,
    nomorWhatsAppOrder: asNonEmptyString(
      map.get("nomor_whatsapp_order"),
      DEFAULT_PUBLIC_SETTINGS.nomorWhatsAppOrder,
    ),
    qrisImageUrl: asNonEmptyString(
      map.get("qris_image_url"),
      DEFAULT_PUBLIC_SETTINGS.qrisImageUrl,
    ),
    petunjukPembayaran: asNonEmptyString(
      map.get("petunjuk_pembayaran"),
      DEFAULT_PUBLIC_SETTINGS.petunjukPembayaran,
    ),
  };
}

export async function getGlobalPriceIdr(): Promise<number> {
  const settings = await getPublicSiteSettings();
  return settings.hargaNormal;
}
