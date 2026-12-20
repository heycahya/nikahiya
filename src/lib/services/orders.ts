import "server-only";
import {
  checkoutInputSchema,
  isValidOrderCode,
  normalizeWhatsAppNumber,
  TRACKING_TOKEN_PATTERN,
} from "@/lib/domain/order";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  CreateOrderAtomicRow,
  InvoiceRow,
  OrderRow,
  PaymentRow,
  TestimonialRow,
} from "@/types/database";
import type { OrderSource } from "@/types/domain";

export interface CreateOrderResult {
  readonly orderId: string;
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly nomorInvoice: string;
  readonly hargaAwal: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly batasBayar: string;
}

export interface OrderTrackingDetail {
  readonly order: OrderRow;
  readonly invoice: InvoiceRow | null;
  readonly latestPayment: PaymentRow | null;
  readonly testimonial: TestimonialRow | null;
  readonly templateName: string;
}

export async function cancelExpiredOrdersSafely(): Promise<number> {
  const adminClient = createAdminClient();
  const { data, error } = await adminClient.rpc("cancel_expired_orders");
  if (error) {
    console.error("Gagal menjalankan cancel_expired_orders", {
      message: error.message,
    });
    return 0;
  }
  return typeof data === "number" ? data : 0;
}

export async function createOrderFromCheckout(
  rawInput: unknown,
  source: OrderSource = "web",
): Promise<CreateOrderResult> {
  const parsed = checkoutInputSchema.parse(rawInput);
  const adminClient = createAdminClient();

  const { data: template, error: templateError } = await adminClient
    .from("templates")
    .select("id")
    .eq("slug", parsed.templateSlug)
    .eq("status_aktif", true)
    .maybeSingle();

  if (templateError || !template) {
    throw new Error("Template tidak ditemukan atau tidak aktif");
  }

  const { data, error } = await adminClient.rpc("create_order_atomic", {
    p_nama: parsed.namaPemesan,
    p_nomor_whatsapp: parsed.nomorWhatsApp,
    p_nomor_whatsapp_normalized: normalizeWhatsAppNumber(parsed.nomorWhatsApp),
    p_email: parsed.email,
    p_template_id: (template as { id: string }).id,
    p_nama_mempelai_wanita: parsed.namaMempelaiWanita,
    p_nama_mempelai_pria: parsed.namaMempelaiPria,
    p_tanggal_acara: parsed.tanggalAcara,
    p_kode_promo: parsed.kodePromo ?? null,
    p_catatan_pelanggan: parsed.catatan,
    p_sumber_order: source,
  });

  if (error || !data) {
    throw new Error(error?.message ?? "Gagal membuat order");
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | CreateOrderAtomicRow
    | undefined;
  if (!row) {
    throw new Error("Gagal membaca hasil pembuatan order");
  }

  return {
    orderId: row.order_id,
    kodeOrder: row.kode_order,
    trackingToken: row.tracking_token,
    nomorInvoice: row.nomor_invoice,
    hargaAwal: row.harga_awal,
    potonganPromo: row.potongan_promo,
    totalBayar: row.total_bayar,
    batasBayar: row.batas_bayar,
  };
}

export async function getOrderTrackingByToken(
  kodeOrder: string,
  trackingToken: string,
): Promise<OrderTrackingDetail | null> {
  if (
    !isValidOrderCode(kodeOrder) ||
    !TRACKING_TOKEN_PATTERN.test(trackingToken)
  ) {
    return null;
  }

  await cancelExpiredOrdersSafely();

  const adminClient = createAdminClient();
  const { data: orderData, error: orderError } = await adminClient
    .from("orders")
    .select("*")
    .eq("kode_order", kodeOrder)
    .eq("tracking_token", trackingToken)
    .maybeSingle();

  if (orderError || !orderData) {
    return null;
  }

  const order = orderData as OrderRow;

  const [invoiceRes, paymentRes, testimonialRes, templateRes] =
    await Promise.all([
      adminClient
        .from("invoices")
        .select("*")
        .eq("order_id", order.id)
        .maybeSingle(),
      adminClient
        .from("payments")
        .select("*")
        .eq("order_id", order.id)
        .order("dibuat_pada", { ascending: false })
        .limit(1)
        .maybeSingle(),
      adminClient
        .from("testimonials")
        .select("*")
        .eq("order_id", order.id)
        .maybeSingle(),
      adminClient
        .from("templates")
        .select("nama")
        .eq("id", order.template_id)
        .maybeSingle(),
    ]);

  return {
    order,
    invoice: (invoiceRes.data as InvoiceRow | null) ?? null,
    latestPayment: (paymentRes.data as PaymentRow | null) ?? null,
    testimonial: (testimonialRes.data as TestimonialRow | null) ?? null,
    templateName:
      (templateRes.data as { nama: string } | null)?.nama ?? "Undangan Digital",
  };
}
