import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/server";

export interface MediaPartnerItem {
  readonly id: string;
  readonly nama: string;
  readonly logoUrl: string;
  readonly linkUrl: string | null;
  readonly kategori: string | null;
  readonly urutanTampil: number;
  readonly statusAktif: boolean;
}

interface MediaPartnerRow {
  id: string;
  nama: string;
  logo_url: string;
  link_url: string | null;
  kategori: string | null;
  urutan_tampil: number;
  status_aktif: boolean;
}

function mapRow(row: MediaPartnerRow): MediaPartnerItem {
  return {
    id: row.id,
    nama: row.nama,
    logoUrl: row.logo_url,
    linkUrl: row.link_url,
    kategori: row.kategori,
    urutanTampil: row.urutan_tampil,
    statusAktif: row.status_aktif,
  };
}

export async function getPublicMediaPartners(): Promise<MediaPartnerItem[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("media_partners")
      .select("id, nama, logo_url, link_url, kategori, urutan_tampil, status_aktif")
      .eq("status_aktif", true)
      .order("urutan_tampil", { ascending: true })
      .order("dibuat_pada", { ascending: true });

    if (error || !data) {
      return [];
    }
    return (data as MediaPartnerRow[]).map(mapRow);
  } catch {
    return [];
  }
}

export async function getAdminMediaPartners(): Promise<MediaPartnerItem[]> {
  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from("media_partners")
      .select("id, nama, logo_url, link_url, kategori, urutan_tampil, status_aktif")
      .order("urutan_tampil", { ascending: true })
      .order("dibuat_pada", { ascending: true });

    if (error || !data) {
      return [];
    }
    return (data as MediaPartnerRow[]).map(mapRow);
  } catch {
    return [];
  }
}
