import "server-only";
import type { ProductRatingSummary } from "@/lib/domain/pricing";
import { createPublicClient } from "@/lib/supabase/server";
import type {
  TemplateRatingPublicRow,
  TemplateRow,
} from "@/types/database";

export interface CatalogTemplateItem {
  readonly id: string;
  readonly nama: string;
  readonly slug: string;
  readonly kategori: string;
  readonly deskripsi: string;
  readonly gambarPreview: string;
  readonly linkDemo: string;
  readonly fitur: readonly string[];
  readonly badge: string | null;
  readonly urutanTampil: number;
  readonly rating: ProductRatingSummary | null;
}

function normalizeFeatures(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string");
}

function buildRatingsMap(
  rows: readonly TemplateRatingPublicRow[],
): Map<string, ProductRatingSummary> {
  const map = new Map<string, ProductRatingSummary>();
  for (const row of rows) {
    const average = Number(row.rata_rata_rating);
    const count = Number(row.jumlah_ulasan);
    if (Number.isFinite(average) && Number.isInteger(count) && count > 0) {
      map.set(row.template_id, { average, count });
    }
  }
  return map;
}

export async function getActiveCatalogTemplates(): Promise<
  readonly CatalogTemplateItem[]
> {
  const supabase = createPublicClient();

  const [templatesRes, ratingsRes] = await Promise.all([
    supabase
      .from("templates")
      .select(
        "id, nama, slug, kategori, deskripsi, gambar_preview, link_demo, fitur, badge, status_aktif, urutan_tampil, dibuat_pada, diubah_pada",
      )
      .eq("status_aktif", true)
      .order("urutan_tampil", { ascending: true }),
    supabase
      .from("template_ratings_public")
      .select("template_id, jumlah_ulasan, rata_rata_rating"),
  ]);

  if (templatesRes.error || !templatesRes.data) {
    console.error("Gagal membaca katalog template", {
      message: templatesRes.error?.message,
    });
    return [];
  }

  const ratingsMap =
    !ratingsRes.error && ratingsRes.data
      ? buildRatingsMap(ratingsRes.data as TemplateRatingPublicRow[])
      : new Map<string, ProductRatingSummary>();

  return (templatesRes.data as TemplateRow[]).map((row) => ({
    id: row.id,
    nama: row.nama,
    slug: row.slug,
    kategori: row.kategori,
    deskripsi: row.deskripsi,
    gambarPreview: row.gambar_preview,
    linkDemo: row.link_demo,
    fitur: normalizeFeatures(row.fitur),
    badge:
      typeof row.badge === "string" && row.badge.trim().length > 0
        ? row.badge.trim()
        : null,
    urutanTampil: row.urutan_tampil,
    rating: ratingsMap.get(row.id) ?? null,
  }));
}
