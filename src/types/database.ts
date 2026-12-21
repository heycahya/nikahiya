import type {
  OrderSource,
  OrderStatus,
  PaymentStatus,
  PaymentVerificationStatus,
  PromoDiscountType,
  TestimonialStatus,
} from "./domain";

export interface AdminUserRow {
  user_id: string;
  email: string;
  dibuat_pada: string;
}

export interface TemplateRow {
  id: string;
  nama: string;
  slug: string;
  kategori: string;
  deskripsi: string;
  gambar_preview: string;
  link_demo: string;
  fitur: unknown;
  badge: string | null;
  status_aktif: boolean;
  urutan_tampil: number;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface CustomerRow {
  id: string;
  nama: string;
  nomor_whatsapp: string;
  nomor_whatsapp_normalized: string;
  email: string;
  sumber_order: OrderSource;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface PromoCodeRow {
  id: string;
  nama_campaign: string;
  kode: string | null;
  deskripsi: string;
  jenis_potongan: PromoDiscountType;
  nilai_potongan: number;
  kuota: number | null;
  kuota_terpakai: number;
  berlaku_dari: string;
  berlaku_sampai: string;
  status_aktif: boolean;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface OrderSequenceRow {
  tahun: number;
  last_seq: number;
}

export interface OrderRow {
  id: string;
  kode_order: string;
  tracking_token: string;
  customer_id: string;
  template_id: string;
  nama_mempelai_wanita: string;
  nama_mempelai_pria: string;
  nama_panggilan_wanita?: string | null;
  nama_panggilan_pria?: string | null;
  tanggal_acara: string;
  jam_acara?: string | null;
  nama_lokasi?: string | null;
  kota_acara?: string | null;
  detail_mempelai_acara?: Record<string, unknown> | null;
  amplop_digital_tamu?: Record<string, unknown> | null;
  harga_awal: number;
  promo_code_id: string | null;
  potongan_promo: number;
  total_harga: number;
  total_bayar: number;
  status_order: OrderStatus;
  status_pembayaran: PaymentStatus;
  batas_bayar: string;
  catatan_pelanggan: string;
  catatan_admin: string;
  selesai_pada: string | null;
  link_undangan_final: string | null;
  link_aktif_sampai: string | null;
  link_nonaktif_pada: string | null;
  dibatalkan_pada: string | null;
  alasan_batal: string | null;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface OrderStatusLogRow {
  id: string;
  order_id: string;
  jenis: "status_order" | "status_pembayaran";
  dari_status: string | null;
  ke_status: string;
  diubah_oleh: "sistem" | "pelanggan" | "admin";
  catatan: string;
  dibuat_pada: string;
}

export interface PaymentRow {
  id: string;
  order_id: string;
  nominal: number;
  metode: "QRIS";
  bukti_bayar_url: string | null;
  status_verifikasi: PaymentVerificationStatus;
  diverifikasi_pada: string | null;
  catatan_admin: string;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface InvoiceRow {
  id: string;
  nomor_invoice: string;
  order_id: string;
  payment_id: string | null;
  nama_pelanggan: string;
  template: string;
  harga: number;
  potongan_promo: number;
  total_bayar: number;
  status_bayar: PaymentStatus;
  dibuat_pada: string;
}

export interface TestimonialRow {
  id: string;
  order_id: string;
  customer_id: string;
  template_id: string;
  rating: number;
  ulasan: string;
  nama_tampilan: string;
  status_moderasi: TestimonialStatus;
  urutan_tampil: number;
  dimoderasi_pada: string | null;
  dibuat_pada: string;
  diubah_pada: string;
}

export interface SiteSettingRow {
  kunci: string;
  nilai: unknown;
  diubah_pada: string;
}

export interface ApprovedTestimonialPublicRow {
  id: string;
  template_id: string;
  template_nama: string;
  rating: number;
  ulasan: string;
  nama_tampilan: string;
  urutan_tampil: number;
  dibuat_pada: string;
}

export interface TemplateRatingPublicRow {
  template_id: string;
  jumlah_ulasan: number;
  rata_rata_rating: number | string;
}

export interface CreateOrderAtomicRow {
  order_id: string;
  kode_order: string;
  tracking_token: string;
  nomor_invoice: string;
  harga_awal: number;
  potongan_promo: number;
  total_bayar: number;
  batas_bayar: string;
}
