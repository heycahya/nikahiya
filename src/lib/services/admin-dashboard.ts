import "server-only";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin, type AuthenticatedAdmin } from "@/lib/auth/admin";
import {
  DEFAULT_GLOBAL_PRICE_IDR,
  isPromoCurrentlyActive,
  type PromoRule,
} from "@/lib/domain/pricing";
import {
  buildDefaultFaqItems,
  DEFAULT_LANDING_COPY,
  parseFaqItems,
  parseLandingCopy,
  type FaqItem,
  type LandingCopy,
} from "@/lib/services/landing";
import { cancelExpiredOrdersSafely } from "@/lib/services/orders";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPaymentProofSignedUrl } from "@/lib/supabase/storage";
import type {
  CustomerRow,
  InvoiceRow,
  OrderRow,
  OrderStatusLogRow,
  PaymentRow,
  PromoCodeRow,
  SiteSettingRow,
  TemplateRatingPublicRow,
  TemplateRow,
  TestimonialRow,
} from "@/types/database";
import type { OrderStatus, PaymentStatus, TestimonialStatus } from "@/types/domain";

export type AdminFinancePeriod = "harian" | "mingguan" | "bulanan";

export interface AdminNavBadges {
  readonly pendingPayments: number;
  readonly pendingTestimonials: number;
}

export interface AdminOrderItem {
  readonly id: string;
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly customerId: string;
  readonly customerName: string;
  readonly customerWhatsApp: string;
  readonly customerWhatsAppNormalized: string;
  readonly customerEmail: string;
  readonly templateId: string;
  readonly templateName: string;
  readonly namaMempelaiWanita: string;
  readonly namaMempelaiPria: string;
  readonly tanggalAcara: string;
  readonly hargaAwal: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly statusOrder: OrderStatus;
  readonly statusPembayaran: PaymentStatus;
  readonly batasBayar: string;
  readonly catatanPelanggan: string;
  readonly catatanAdmin: string;
  readonly linkUndanganFinal: string | null;
  readonly linkAktifSampai: string | null;
  readonly linkNonaktifPada: string | null;
  readonly selesaiPada: string | null;
  readonly dibuatPada: string;
  readonly nomorInvoice: string | null;
}

export interface AdminPaymentItem {
  readonly id: string;
  readonly orderId: string;
  readonly kodeOrder: string;
  readonly customerName: string;
  readonly orderTotalBayar: number;
  readonly orderStatus: OrderStatus;
  readonly orderPaymentStatus: PaymentStatus;
  readonly nominal: number;
  readonly statusVerifikasi: PaymentRow["status_verifikasi"];
  readonly buktiBayarUrl: string | null;
  readonly buktiSignedUrl: string | null;
  readonly diverifikasiPada: string | null;
  readonly catatanAdmin: string;
  readonly dibuatPada: string;
}

export interface AdminTemplateItem {
  readonly id: string;
  readonly nama: string;
  readonly slug: string;
  readonly kategori: string;
  readonly deskripsi: string;
  readonly gambarPreview: string;
  readonly linkDemo: string;
  readonly fitur: readonly string[];
  readonly badge: string | null;
  readonly statusAktif: boolean;
  readonly urutanTampil: number;
  readonly hargaGlobal: number;
  readonly ratingAverage: number | null;
  readonly ratingCount: number;
}

export interface AdminPromoItem {
  readonly id: string;
  readonly namaCampaign: string;
  readonly kode: string | null;
  readonly deskripsi: string;
  readonly jenisPotongan: PromoCodeRow["jenis_potongan"];
  readonly nilaiPotongan: number;
  readonly kuota: number | null;
  readonly kuotaTerpakai: number;
  readonly berlakuDari: string;
  readonly berlakuSampai: string;
  readonly statusAktif: boolean;
  readonly isStorefrontActive: boolean;
}

export interface AdminCustomerItem {
  readonly id: string;
  readonly nama: string;
  readonly nomorWhatsApp: string;
  readonly nomorWhatsAppNormalized: string;
  readonly email: string;
  readonly sumberOrder: string;
  readonly themes: readonly string[];
  readonly orderCount: number;
  readonly paidCount: number;
  readonly lastOrderAt: string | null;
  readonly purchaseSegment: "sudah_lunas" | "belum_bayar";
  readonly orders: readonly {
    readonly id: string;
    readonly kodeOrder: string;
    readonly templateName: string;
    readonly totalBayar: number;
    readonly statusOrder: OrderStatus;
    readonly statusPembayaran: PaymentStatus;
    readonly dibuatPada: string;
  }[];
}

export interface AdminInvoiceItem {
  readonly id: string;
  readonly nomorInvoice: string;
  readonly orderId: string;
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly namaPelanggan: string;
  readonly template: string;
  readonly harga: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly statusBayar: PaymentStatus;
  readonly dibuatPada: string;
}

export interface AdminFinanceRow {
  readonly id: string;
  readonly orderId: string;
  readonly kodeOrder: string;
  readonly customerName: string;
  readonly templateName: string;
  readonly nominal: number;
  readonly diverifikasiPada: string;
  readonly periodKey: string;
}

export interface AdminFinanceSummary {
  readonly period: AdminFinancePeriod;
  readonly totalIncome: number;
  readonly transactionCount: number;
  readonly buckets: readonly {
    readonly key: string;
    readonly label: string;
    readonly total: number;
    readonly count: number;
  }[];
  readonly entries: readonly AdminFinanceRow[];
}

export interface AdminTestimonialItem {
  readonly id: string;
  readonly orderId: string;
  readonly kodeOrder: string;
  readonly customerName: string;
  readonly templateName: string;
  readonly orderSelesaiPada: string | null;
  readonly rating: number;
  readonly ulasan: string;
  readonly namaTampilan: string;
  readonly statusModerasi: TestimonialStatus;
  readonly urutanTampil: number;
  readonly dimoderasiPada: string | null;
  readonly dibuatPada: string;
}

export interface AdminSummaryData {
  readonly orderBaru: number;
  readonly orderDikerjakan: number;
  readonly orderSelesai: number;
  readonly pendingPayments: number;
  readonly pendingTestimonials: number;
  readonly incomeToday: number;
  readonly incomeThisMonth: number;
  readonly activeCampaign: AdminPromoItem | null;
  readonly recentOrders: readonly AdminOrderItem[];
}

export interface AdminContentSettingsData {
  readonly hargaNormal: number;
  readonly teksLanding: LandingCopy;
  readonly teksFaq: readonly FaqItem[];
  readonly activeCampaignName: string | null;
}

export interface AdminSiteSettingsData {
  readonly nomorWhatsAppOrder: string;
  readonly qrisImageUrl: string;
  readonly petunjukPembayaran: string;
  readonly kontakFooter: {
    readonly whatsapp: string;
    readonly gmail: string;
    readonly instagram: string;
    readonly facebook: { readonly label: string; readonly url: string };
    readonly threads: string;
  };
}

export const DEFAULT_KONTAK_FOOTER: AdminSiteSettingsData["kontakFooter"] = {
  whatsapp: "0877-2314-3269",
  gmail: "nikahiya.id@gmail.com",
  instagram: "@nikahiya.id",
  facebook: {
    label: "Nikahiya ID",
    url: "https://www.facebook.com/profile.php?id=61597788742213",
  },
  threads: "@nikahiya.id",
};

export async function requireAdminApi(): Promise<
  | { readonly ok: true; readonly admin: AuthenticatedAdmin }
  | { readonly ok: false; readonly response: NextResponse }
> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Akses ditolak" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  return { ok: true, admin };
}

function getJakartaDateKey(isoDate: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(isoDate));
}

function getJakartaWeekKey(isoDate: string): string {
  const dateKey = getJakartaDateKey(isoDate);
  const date = new Date(`${dateKey}T00:00:00Z`);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - day + 1);
  return `Minggu ${date.toISOString().slice(0, 10)}`;
}

function getJakartaMonthKey(isoDate: string): string {
  return getJakartaDateKey(isoDate).slice(0, 7);
}

export function aggregateVerifiedPaymentsForFinance(
  payments: readonly (Pick<
    PaymentRow,
    "id" | "order_id" | "nominal" | "status_verifikasi" | "diverifikasi_pada" | "dibuat_pada"
  > & {
    readonly kodeOrder: string;
    readonly customerName: string;
    readonly templateName: string;
    readonly orderStatus: OrderStatus;
  })[],
  period: AdminFinancePeriod,
): AdminFinanceSummary {
  const verified = payments.filter(
    (p) => p.status_verifikasi === "terverifikasi" && p.orderStatus !== "batal",
  );
  const bucketMap = new Map<string, { total: number; count: number }>();
  const entries: AdminFinanceRow[] = [];
  let totalIncome = 0;

  for (const item of verified) {
    const timestamp = item.diverifikasi_pada ?? item.dibuat_pada;
    const periodKey =
      period === "harian"
        ? getJakartaDateKey(timestamp)
        : period === "mingguan"
          ? getJakartaWeekKey(timestamp)
          : getJakartaMonthKey(timestamp);
    totalIncome += item.nominal;
    const prev = bucketMap.get(periodKey) ?? { total: 0, count: 0 };
    bucketMap.set(periodKey, {
      total: prev.total + item.nominal,
      count: prev.count + 1,
    });
    entries.push({
      id: item.id,
      orderId: item.order_id,
      kodeOrder: item.kodeOrder,
      customerName: item.customerName,
      templateName: item.templateName,
      nominal: item.nominal,
      diverifikasiPada: timestamp,
      periodKey,
    });
  }

  const buckets = [...bucketMap.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, stat]) => ({
      key,
      label: key,
      total: stat.total,
      count: stat.count,
    }));

  return {
    period,
    totalIncome,
    transactionCount: verified.length,
    buckets,
    entries,
  };
}

async function readSettingsMap(): Promise<Map<string, unknown>> {
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from("site_settings")
    .select("kunci, nilai, diubah_pada");
  return new Map(
    ((data ?? []) as SiteSettingRow[]).map((row) => [row.kunci, row.nilai]),
  );
}

export async function getAdminNavBadges(): Promise<AdminNavBadges> {
  const adminClient = createAdminClient();
  const [payRes, testiRes] = await Promise.all([
    adminClient
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status_verifikasi", "menunggu"),
    adminClient
      .from("testimonials")
      .select("id", { count: "exact", head: true })
      .eq("status_moderasi", "menunggu_persetujuan"),
  ]);
  return {
    pendingPayments: payRes.count ?? 0,
    pendingTestimonials: testiRes.count ?? 0,
  };
}

export async function getAdminOrders(filters?: {
  search?: string;
  statusOrder?: string;
  statusPembayaran?: string;
}): Promise<readonly AdminOrderItem[]> {
  await cancelExpiredOrdersSafely();
  const adminClient = createAdminClient();
  const [ordersRes, customersRes, templatesRes, invoicesRes] =
    await Promise.all([
      adminClient
        .from("orders")
        .select("*")
        .order("dibuat_pada", { ascending: false }),
      adminClient.from("customers").select("*"),
      adminClient.from("templates").select("id, nama"),
      adminClient.from("invoices").select("order_id, nomor_invoice"),
    ]);

  const customersMap = new Map(
    ((customersRes.data ?? []) as CustomerRow[]).map((c) => [c.id, c]),
  );
  const templatesMap = new Map(
    ((templatesRes.data ?? []) as Pick<TemplateRow, "id" | "nama">[]).map(
      (t) => [t.id, t.nama],
    ),
  );
  const invoicesMap = new Map(
    ((invoicesRes.data ?? []) as Pick<InvoiceRow, "order_id" | "nomor_invoice">[]).map(
      (i) => [i.order_id, i.nomor_invoice],
    ),
  );

  let items: AdminOrderItem[] = ((ordersRes.data ?? []) as OrderRow[]).map(
    (order) => {
      const customer = customersMap.get(order.customer_id);
      return {
        id: order.id,
        kodeOrder: order.kode_order,
        trackingToken: order.tracking_token,
        customerId: order.customer_id,
        customerName: customer?.nama ?? "-",
        customerWhatsApp: customer?.nomor_whatsapp ?? "-",
        customerWhatsAppNormalized: customer?.nomor_whatsapp_normalized ?? "",
        customerEmail: customer?.email ?? "-",
        templateId: order.template_id,
        templateName: templatesMap.get(order.template_id) ?? "Undangan Digital",
        namaMempelaiWanita: order.nama_mempelai_wanita,
        namaMempelaiPria: order.nama_mempelai_pria,
        tanggalAcara: order.tanggal_acara,
        hargaAwal: order.harga_awal,
        potonganPromo: order.potongan_promo,
        totalBayar: order.total_bayar,
        statusOrder: order.status_order,
        statusPembayaran: order.status_pembayaran,
        batasBayar: order.batas_bayar,
        catatanPelanggan: order.catatan_pelanggan,
        catatanAdmin: order.catatan_admin,
        linkUndanganFinal: order.link_undangan_final,
        linkAktifSampai: order.link_aktif_sampai,
        linkNonaktifPada: order.link_nonaktif_pada,
        selesaiPada: order.selesai_pada,
        dibuatPada: order.dibuat_pada,
        nomorInvoice: invoicesMap.get(order.id) ?? null,
      };
    },
  );

  const search = filters?.search?.trim().toLowerCase() ?? "";
  if (search) {
    items = items.filter(
      (o) =>
        o.kodeOrder.toLowerCase().includes(search) ||
        o.customerName.toLowerCase().includes(search) ||
        o.customerWhatsApp.toLowerCase().includes(search) ||
        o.customerWhatsAppNormalized.includes(search) ||
        (o.nomorInvoice?.toLowerCase().includes(search) ?? false),
    );
  }
  if (filters?.statusOrder && filters.statusOrder !== "all") {
    items = items.filter((o) => o.statusOrder === filters.statusOrder);
  }
  if (filters?.statusPembayaran && filters.statusPembayaran !== "all") {
    items = items.filter((o) => o.statusPembayaran === filters.statusPembayaran);
  }

  return items;
}

export async function getAdminOrderLogs(
  orderId: string,
): Promise<readonly OrderStatusLogRow[]> {
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from("order_status_logs")
    .select("*")
    .eq("order_id", orderId)
    .order("dibuat_pada", { ascending: false });
  return (data ?? []) as OrderStatusLogRow[];
}

export async function getAdminPayments(
  statusFilter?: string,
): Promise<readonly AdminPaymentItem[]> {
  await cancelExpiredOrdersSafely();
  const adminClient = createAdminClient();
  const [paymentsRes, ordersRes, customersRes] = await Promise.all([
    adminClient
      .from("payments")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    adminClient.from("orders").select("*"),
    adminClient.from("customers").select("id, nama"),
  ]);

  const ordersMap = new Map(
    ((ordersRes.data ?? []) as OrderRow[]).map((o) => [o.id, o]),
  );
  const customersMap = new Map(
    ((customersRes.data ?? []) as Pick<CustomerRow, "id" | "nama">[]).map((c) => [
      c.id,
      c.nama,
    ]),
  );

  let rows = (paymentsRes.data ?? []) as PaymentRow[];
  if (statusFilter && statusFilter !== "all") {
    rows = rows.filter((p) => p.status_verifikasi === statusFilter);
  }

  const results = await Promise.all(
    rows.map(async (p): Promise<AdminPaymentItem> => {
      const order = ordersMap.get(p.order_id);
      const signedUrl = p.bukti_bayar_url
        ? await createPaymentProofSignedUrl(adminClient, p.bukti_bayar_url)
        : null;
      return {
        id: p.id,
        orderId: p.order_id,
        kodeOrder: order?.kode_order ?? "-",
        customerName: order ? (customersMap.get(order.customer_id) ?? "-") : "-",
        orderTotalBayar: order?.total_bayar ?? p.nominal,
        orderStatus: order?.status_order ?? "baru",
        orderPaymentStatus: order?.status_pembayaran ?? "menunggu_pembayaran",
        nominal: p.nominal,
        statusVerifikasi: p.status_verifikasi,
        buktiBayarUrl: p.bukti_bayar_url,
        buktiSignedUrl: signedUrl,
        diverifikasiPada: p.diverifikasi_pada,
        catatanAdmin: p.catatan_admin,
        dibuatPada: p.dibuat_pada,
      };
    }),
  );

  return results;
}

export async function getAdminTemplates(): Promise<readonly AdminTemplateItem[]> {
  const adminClient = createAdminClient();
  const [templatesRes, ratingsRes, settingsMap] = await Promise.all([
    adminClient
      .from("templates")
      .select("*")
      .order("urutan_tampil", { ascending: true }),
    adminClient
      .from("template_ratings_public")
      .select("template_id, jumlah_ulasan, rata_rata_rating"),
    readSettingsMap(),
  ]);

  const rawPrice = settingsMap.get("harga_normal");
  const hargaGlobal =
    typeof rawPrice === "number" && Number.isInteger(rawPrice) && rawPrice >= 0
      ? rawPrice
      : DEFAULT_GLOBAL_PRICE_IDR;

  const ratingsMap = new Map(
    ((ratingsRes.data ?? []) as TemplateRatingPublicRow[]).map((r) => [
      r.template_id,
      { average: Number(r.rata_rata_rating), count: Number(r.jumlah_ulasan) },
    ]),
  );

  return ((templatesRes.data ?? []) as TemplateRow[]).map((t) => {
    const rating = ratingsMap.get(t.id);
    return {
      id: t.id,
      nama: t.nama,
      slug: t.slug,
      kategori: t.kategori,
      deskripsi: t.deskripsi,
      gambarPreview: t.gambar_preview,
      linkDemo: t.link_demo,
      fitur: Array.isArray(t.fitur)
        ? t.fitur.filter((f): f is string => typeof f === "string")
        : [],
      badge: t.badge,
      statusAktif: t.status_aktif,
      urutanTampil: t.urutan_tampil,
      hargaGlobal,
      ratingAverage: rating ? rating.average : null,
      ratingCount: rating ? rating.count : 0,
    };
  });
}

export async function getAdminPromos(): Promise<readonly AdminPromoItem[]> {
  const adminClient = createAdminClient();
  const [promosRes, settingsMap] = await Promise.all([
    adminClient
      .from("promo_codes")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    readSettingsMap(),
  ]);
  const activeIdRaw = settingsMap.get("campaign_aktif_id");
  const activeId = typeof activeIdRaw === "string" ? activeIdRaw : null;

  return ((promosRes.data ?? []) as PromoCodeRow[]).map((p) => ({
    id: p.id,
    namaCampaign: p.nama_campaign,
    kode: p.kode,
    deskripsi: p.deskripsi,
    jenisPotongan: p.jenis_potongan,
    nilaiPotongan: p.nilai_potongan,
    kuota: p.kuota,
    kuotaTerpakai: p.kuota_terpakai,
    berlakuDari: p.berlaku_dari,
    berlakuSampai: p.berlaku_sampai,
    statusAktif: p.status_aktif,
    isStorefrontActive: activeId === p.id,
  }));
}

export async function getAdminCustomers(filters?: {
  search?: string;
  segment?: string;
  theme?: string;
}): Promise<readonly AdminCustomerItem[]> {
  const adminClient = createAdminClient();
  const [customersRes, ordersRes, templatesRes] = await Promise.all([
    adminClient
      .from("customers")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    adminClient
      .from("orders")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    adminClient.from("templates").select("id, nama"),
  ]);

  const templatesMap = new Map(
    ((templatesRes.data ?? []) as Pick<TemplateRow, "id" | "nama">[]).map(
      (t) => [t.id, t.nama],
    ),
  );
  const ordersByCustomer = new Map<string, OrderRow[]>();
  for (const order of (ordersRes.data ?? []) as OrderRow[]) {
    const existing = ordersByCustomer.get(order.customer_id) ?? [];
    existing.push(order);
    ordersByCustomer.set(order.customer_id, existing);
  }

  let items: AdminCustomerItem[] = ((customersRes.data ?? []) as CustomerRow[]).map(
    (c) => {
      const custOrders = ordersByCustomer.get(c.id) ?? [];
      const paidCount = custOrders.filter(
        (o) => o.status_pembayaran === "lunas_terverifikasi" && o.status_order !== "batal",
      ).length;
      const themes = [
        ...new Set(
          custOrders.map((o) => templatesMap.get(o.template_id) ?? "Undangan Digital"),
        ),
      ];
      return {
        id: c.id,
        nama: c.nama,
        nomorWhatsApp: c.nomor_whatsapp,
        nomorWhatsAppNormalized: c.nomor_whatsapp_normalized,
        email: c.email,
        sumberOrder: c.sumber_order,
        themes,
        orderCount: custOrders.length,
        paidCount,
        lastOrderAt: custOrders[0]?.dibuat_pada ?? null,
        purchaseSegment: paidCount > 0 ? "sudah_lunas" : "belum_bayar",
        orders: custOrders.map((o) => ({
          id: o.id,
          kodeOrder: o.kode_order,
          templateName: templatesMap.get(o.template_id) ?? "Undangan Digital",
          totalBayar: o.total_bayar,
          statusOrder: o.status_order,
          statusPembayaran: o.status_pembayaran,
          dibuatPada: o.dibuat_pada,
        })),
      };
    },
  );

  const search = filters?.search?.trim().toLowerCase() ?? "";
  if (search) {
    items = items.filter(
      (c) =>
        c.nama.toLowerCase().includes(search) ||
        c.nomorWhatsApp.toLowerCase().includes(search) ||
        c.nomorWhatsAppNormalized.includes(search) ||
        c.email.toLowerCase().includes(search),
    );
  }
  if (filters?.segment && filters.segment !== "all") {
    items = items.filter((c) => c.purchaseSegment === filters.segment);
  }
  if (filters?.theme && filters.theme !== "all") {
    items = items.filter((c) => c.themes.includes(filters.theme ?? ""));
  }

  return items;
}

export async function getAdminInvoices(): Promise<readonly AdminInvoiceItem[]> {
  const adminClient = createAdminClient();
  const [invoicesRes, ordersRes] = await Promise.all([
    adminClient
      .from("invoices")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    adminClient.from("orders").select("id, kode_order, tracking_token"),
  ]);

  const ordersMap = new Map(
    ((ordersRes.data ?? []) as Pick<OrderRow, "id" | "kode_order" | "tracking_token">[]).map(
      (o) => [o.id, o],
    ),
  );

  return ((invoicesRes.data ?? []) as InvoiceRow[]).map((inv) => {
    const order = ordersMap.get(inv.order_id);
    return {
      id: inv.id,
      nomorInvoice: inv.nomor_invoice,
      orderId: inv.order_id,
      kodeOrder: order?.kode_order ?? "-",
      trackingToken: order?.tracking_token ?? "",
      namaPelanggan: inv.nama_pelanggan,
      template: inv.template,
      harga: inv.harga,
      potonganPromo: inv.potongan_promo,
      totalBayar: inv.total_bayar,
      statusBayar: inv.status_bayar,
      dibuatPada: inv.dibuat_pada,
    };
  });
}

export async function getAdminFinanceSummary(
  period: AdminFinancePeriod = "bulanan",
): Promise<AdminFinanceSummary> {
  const adminClient = createAdminClient();
  const [paymentsRes, ordersRes, customersRes, templatesRes] =
    await Promise.all([
      adminClient
        .from("payments")
        .select("*")
        .eq("status_verifikasi", "terverifikasi")
        .order("diverifikasi_pada", { ascending: false }),
      adminClient.from("orders").select("id, kode_order, customer_id, template_id, status_order"),
      adminClient.from("customers").select("id, nama"),
      adminClient.from("templates").select("id, nama"),
    ]);

  const ordersMap = new Map(
    ((ordersRes.data ?? []) as Pick<
      OrderRow,
      "id" | "kode_order" | "customer_id" | "template_id" | "status_order"
    >[]).map((o) => [o.id, o]),
  );
  const customersMap = new Map(
    ((customersRes.data ?? []) as Pick<CustomerRow, "id" | "nama">[]).map((c) => [
      c.id,
      c.nama,
    ]),
  );
  const templatesMap = new Map(
    ((templatesRes.data ?? []) as Pick<TemplateRow, "id" | "nama">[]).map(
      (t) => [t.id, t.nama],
    ),
  );

  const enriched = ((paymentsRes.data ?? []) as PaymentRow[]).map((p) => {
    const order = ordersMap.get(p.order_id);
    return {
      ...p,
      kodeOrder: order?.kode_order ?? "-",
      customerName: order ? (customersMap.get(order.customer_id) ?? "-") : "-",
      templateName: order
        ? (templatesMap.get(order.template_id) ?? "Undangan Digital")
        : "-",
      orderStatus: order?.status_order ?? "batal",
    };
  });

  return aggregateVerifiedPaymentsForFinance(enriched, period);
}

export async function getAdminTestimonials(
  statusFilter?: string,
): Promise<{
  readonly items: readonly AdminTestimonialItem[];
  readonly pendingCount: number;
}> {
  const adminClient = createAdminClient();
  const [testiRes, ordersRes, customersRes, templatesRes] = await Promise.all([
    adminClient
      .from("testimonials")
      .select("*")
      .order("urutan_tampil", { ascending: true })
      .order("dibuat_pada", { ascending: false }),
    adminClient.from("orders").select("id, kode_order, selesai_pada"),
    adminClient.from("customers").select("id, nama"),
    adminClient.from("templates").select("id, nama"),
  ]);

  const ordersMap = new Map(
    ((ordersRes.data ?? []) as Pick<OrderRow, "id" | "kode_order" | "selesai_pada">[]).map(
      (o) => [o.id, o],
    ),
  );
  const customersMap = new Map(
    ((customersRes.data ?? []) as Pick<CustomerRow, "id" | "nama">[]).map((c) => [
      c.id,
      c.nama,
    ]),
  );
  const templatesMap = new Map(
    ((templatesRes.data ?? []) as Pick<TemplateRow, "id" | "nama">[]).map(
      (t) => [t.id, t.nama],
    ),
  );

  const all = ((testiRes.data ?? []) as TestimonialRow[]).map((t) => {
    const order = ordersMap.get(t.order_id);
    return {
      id: t.id,
      orderId: t.order_id,
      kodeOrder: order?.kode_order ?? "-",
      customerName: customersMap.get(t.customer_id) ?? "-",
      templateName: templatesMap.get(t.template_id) ?? "Undangan Digital",
      orderSelesaiPada: order?.selesai_pada ?? null,
      rating: t.rating,
      ulasan: t.ulasan,
      namaTampilan: t.nama_tampilan,
      statusModerasi: t.status_moderasi,
      urutanTampil: t.urutan_tampil,
      dimoderasiPada: t.dimoderasi_pada,
      dibuatPada: t.dibuat_pada,
    };
  });

  const pendingCount = all.filter(
    (t) => t.statusModerasi === "menunggu_persetujuan",
  ).length;
  const items =
    statusFilter && statusFilter !== "all"
      ? all.filter((t) => t.statusModerasi === statusFilter)
      : all;

  return { items, pendingCount };
}

export async function getAdminSummary(): Promise<AdminSummaryData> {
  await cancelExpiredOrdersSafely();
  const [orders, finance, badges, promos] = await Promise.all([
    getAdminOrders(),
    getAdminFinanceSummary("harian"),
    getAdminNavBadges(),
    getAdminPromos(),
  ]);

  const todayKey = getJakartaDateKey(new Date().toISOString());
  const monthKey = todayKey.slice(0, 7);

  let incomeToday = 0;
  let incomeThisMonth = 0;
  for (const entry of finance.entries) {
    const key = getJakartaDateKey(entry.diverifikasiPada);
    if (key === todayKey) {
      incomeToday += entry.nominal;
    }
    if (key.slice(0, 7) === monthKey) {
      incomeThisMonth += entry.nominal;
    }
  }

  const activeCampaign =
    promos.find((p) => {
      if (!p.isStorefrontActive) return false;
      const rule: PromoRule = {
        id: p.id,
        kode: p.kode,
        jenisPotongan: p.jenisPotongan,
        nilaiPotongan: p.nilaiPotongan,
        kuota: p.kuota,
        kuotaTerpakai: p.kuotaTerpakai,
        berlakuDari: p.berlakuDari,
        berlakuSampai: p.berlakuSampai,
        statusAktif: p.statusAktif,
      };
      return isPromoCurrentlyActive(rule);
    }) ?? null;

  return {
    orderBaru: orders.filter((o) => o.statusOrder === "baru").length,
    orderDikerjakan: orders.filter((o) => o.statusOrder === "dikerjakan").length,
    orderSelesai: orders.filter((o) => o.statusOrder === "selesai").length,
    pendingPayments: badges.pendingPayments,
    pendingTestimonials: badges.pendingTestimonials,
    incomeToday,
    incomeThisMonth,
    activeCampaign,
    recentOrders: orders.slice(0, 8),
  };
}

export async function getAdminContentSettings(): Promise<AdminContentSettingsData> {
  const settingsMap = await readSettingsMap();
  const rawPrice = settingsMap.get("harga_normal");
  const hargaNormal =
    typeof rawPrice === "number" && Number.isInteger(rawPrice) && rawPrice >= 0
      ? rawPrice
      : DEFAULT_GLOBAL_PRICE_IDR;
  const teksLanding = parseLandingCopy(settingsMap.get("teks_landing"));
  const teksFaq = parseFaqItems(settingsMap.get("teks_faq"), hargaNormal);
  const campaignId = settingsMap.get("campaign_aktif_id");
  let activeCampaignName: string | null = null;
  if (typeof campaignId === "string" && campaignId.trim().length > 0) {
    const adminClient = createAdminClient();
    const { data } = await adminClient
      .from("promo_codes")
      .select("nama_campaign, status_aktif")
      .eq("id", campaignId.trim())
      .maybeSingle();
    const row = data as { nama_campaign: string; status_aktif: boolean } | null;
    if (row?.status_aktif) {
      activeCampaignName = row.nama_campaign;
    }
  }

  return {
    hargaNormal,
    teksLanding: teksLanding ?? DEFAULT_LANDING_COPY,
    teksFaq: teksFaq.length > 0 ? teksFaq : buildDefaultFaqItems(hargaNormal),
    activeCampaignName,
  };
}

export async function getAdminSiteSettings(): Promise<AdminSiteSettingsData> {
  const settingsMap = await readSettingsMap();
  const rawWa = settingsMap.get("nomor_whatsapp_order");
  const rawQris = settingsMap.get("qris_image_url");
  const rawHint = settingsMap.get("petunjuk_pembayaran");
  const rawKontak = settingsMap.get("kontak_footer") as Record<string, unknown> | undefined;
  const rawFb =
    rawKontak && typeof rawKontak.facebook === "object" && rawKontak.facebook !== null
      ? (rawKontak.facebook as Record<string, unknown>)
      : undefined;

  return {
    nomorWhatsAppOrder:
      typeof rawWa === "string" && rawWa.trim().length > 0
        ? rawWa.trim()
        : "6287723143269",
    qrisImageUrl:
      typeof rawQris === "string" && rawQris.trim().length > 0
        ? rawQris.trim()
        : "/assets/images/qris-nikahiya.jpg",
    petunjukPembayaran:
      typeof rawHint === "string" && rawHint.trim().length > 0
        ? rawHint.trim()
        : "Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya.",
    kontakFooter: {
      whatsapp:
        typeof rawKontak?.whatsapp === "string"
          ? rawKontak.whatsapp
          : DEFAULT_KONTAK_FOOTER.whatsapp,
      gmail:
        typeof rawKontak?.gmail === "string"
          ? rawKontak.gmail
          : DEFAULT_KONTAK_FOOTER.gmail,
      instagram:
        typeof rawKontak?.instagram === "string"
          ? rawKontak.instagram
          : DEFAULT_KONTAK_FOOTER.instagram,
      facebook: {
        label:
          typeof rawFb?.label === "string"
            ? rawFb.label
            : DEFAULT_KONTAK_FOOTER.facebook.label,
        url:
          typeof rawFb?.url === "string"
            ? rawFb.url
            : DEFAULT_KONTAK_FOOTER.facebook.url,
      },
      threads:
        typeof rawKontak?.threads === "string"
          ? rawKontak.threads
          : DEFAULT_KONTAK_FOOTER.threads,
    },
  };
}
