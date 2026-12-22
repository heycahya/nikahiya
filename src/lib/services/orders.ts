import "server-only";
import {
  calculateOrderPricing,
  normalizePromoCode,
  PROMO_FAILURE_MESSAGE,
  type PromoRule,
} from "@/lib/domain/pricing";
import {
  checkoutInputSchema,
  hasForbiddenCheckoutGiftField,
  isValidOrderCode,
  normalizeWhatsAppNumber,
  orderSupplementaryDetailsSchema,
  testimonialInputSchema,
  TRACKING_TOKEN_PATTERN,
} from "@/lib/domain/order";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildPaymentProofObjectPath,
  hasValidPaymentProofMagicBytes,
  STORAGE_BUCKETS,
  validatePaymentProofFile,
} from "@/lib/supabase/storage";
import { buildCheckoutPaymentPath } from "@/lib/domain/invoice";
import {
  sendNewOrderEmails,
  sendPaymentProofUploadedEmail,
} from "@/lib/services/email";
import {
  fetchActiveCampaign,
  type ActivePublicCampaign,
} from "@/lib/services/landing";
import {
  getGlobalPriceIdr,
  getPublicSiteSettings,
} from "@/lib/services/settings";
import {
  getActiveCatalogTemplates,
  type CatalogTemplateItem,
} from "@/lib/services/templates";
import type {
  CreateOrderAtomicRow,
  CustomerRow,
  InvoiceRow,
  OrderRow,
  PaymentRow,
  PromoCodeRow,
  TestimonialRow,
} from "@/types/database";
import type { OrderSource } from "@/types/domain";

export const PAYMENT_UPLOADED_MESSAGE =
  "Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok.";
export const ORDER_EXPIRED_MESSAGE =
  "Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin via WhatsApp kalau kamu masih mau order.";
export const TESTIMONIAL_SUBMITTED_MESSAGE =
  "Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui.";

export class OrderServiceError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "OrderServiceError";
    this.status = status;
  }
}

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
  readonly customerName: string;
}

export interface PromoValidationResponse {
  readonly valid: boolean;
  readonly message: string;
  readonly kode: string | null;
  readonly namaCampaign: string | null;
  readonly hargaAwal: number;
  readonly potonganPromo: number;
  readonly totalBayar: number;
}

export interface CheckoutContext {
  readonly template: CatalogTemplateItem | null;
  readonly hargaNormal: number;
  readonly activeCampaign: ActivePublicCampaign | null;
  readonly nomorWhatsAppOrder: string;
}

export interface SubmitPaymentProofResult {
  readonly paymentId: string;
  readonly statusPembayaran: "bukti_diunggah";
  readonly message: string;
}

export interface SubmitTestimonialResult {
  readonly testimonialId: string;
  readonly statusModerasi: "menunggu_persetujuan";
  readonly message: string;
}

export async function cancelExpiredOrdersSafely(): Promise<number> {
  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.rpc("cancel_expired_orders");
    if (error) {
      console.error("Gagal menjalankan cancel_expired_orders", {
        message: error.message,
      });
      return 0;
    }
    return typeof data === "number" ? data : 0;
  } catch (error) {
    console.error("Error cancel_expired_orders", {
      message: error instanceof Error ? error.message : String(error),
    });
    return 0;
  }
}

export async function getActiveCheckoutContext(
  themeSlug: string | undefined,
): Promise<CheckoutContext> {
  const cleanSlug = themeSlug?.trim().toLowerCase() ?? "";
  const [settings, templates] = await Promise.all([
    getPublicSiteSettings(),
    getActiveCatalogTemplates(),
  ]);
  const template = cleanSlug
    ? (templates.find((item) => item.slug.toLowerCase() === cleanSlug) ?? null)
    : null;
  const activeCampaign = await fetchActiveCampaign(
    settings.campaignAktifId,
    settings.hargaNormal,
  );
  const autoCampaign = activeCampaign && !activeCampaign.kode ? activeCampaign : null;

  return {
    template,
    hargaNormal: settings.hargaNormal,
    activeCampaign: autoCampaign,
    nomorWhatsAppOrder: settings.nomorWhatsAppOrder,
  };
}

function toPromoRule(row: PromoCodeRow): PromoRule {
  return {
    id: row.id,
    kode: row.kode,
    jenisPotongan: row.jenis_potongan,
    nilaiPotongan: row.nilai_potongan,
    kuota: row.kuota,
    kuotaTerpakai: row.kuota_terpakai,
    berlakuDari: row.berlaku_dari,
    berlakuSampai: row.berlaku_sampai,
    statusAktif: row.status_aktif,
  };
}

export async function validatePromoCodeForCheckout(
  rawCode: string,
): Promise<PromoValidationResponse> {
  await cancelExpiredOrdersSafely();
  const hargaAwal = await getGlobalPriceIdr();
  const normalizedCode = normalizePromoCode(rawCode);

  if (!normalizedCode) {
    return {
      valid: false,
      message: PROMO_FAILURE_MESSAGE,
      kode: null,
      namaCampaign: null,
      hargaAwal,
      potonganPromo: 0,
      totalBayar: hargaAwal,
    };
  }

  const adminClient = createAdminClient();
  const { data, error } = await adminClient
    .from("promo_codes")
    .select(
      "id, nama_campaign, kode, deskripsi, jenis_potongan, nilai_potongan, kuota, kuota_terpakai, berlaku_dari, berlaku_sampai, status_aktif, dibuat_pada, diubah_pada",
    )
    .not("kode", "is", null)
    .eq("status_aktif", true);

  if (error || !data) {
    return {
      valid: false,
      message: PROMO_FAILURE_MESSAGE,
      kode: null,
      namaCampaign: null,
      hargaAwal,
      potonganPromo: 0,
      totalBayar: hargaAwal,
    };
  }

  const matched = (data as PromoCodeRow[]).find(
    (row) => normalizePromoCode(row.kode) === normalizedCode,
  );
  const pricing = calculateOrderPricing({
    basePrice: hargaAwal,
    promo: matched ? toPromoRule(matched) : null,
    inputCode: normalizedCode,
  });

  const isValid = pricing.promoId !== null && matched !== undefined;
  return {
    valid: isValid,
    message: pricing.promoMessage ?? PROMO_FAILURE_MESSAGE,
    kode: isValid ? normalizePromoCode(matched.kode) : null,
    namaCampaign: isValid ? matched.nama_campaign : null,
    hargaAwal: pricing.hargaAwal,
    potonganPromo: pricing.potonganPromo,
    totalBayar: pricing.totalBayar,
  };
}

export async function createOrderFromCheckout(
  rawInput: unknown,
  source: OrderSource = "web",
): Promise<CreateOrderResult> {
  if (hasForbiddenCheckoutGiftField(rawInput)) {
    throw new OrderServiceError(
      "Data amplop digital untuk tamu hanya bisa diisi setelah pembayaran terverifikasi.",
      400,
    );
  }
  const parsed = checkoutInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Data checkout tidak valid";
    throw new OrderServiceError(firstIssue, 400);
  }

  await cancelExpiredOrdersSafely();

  const input = parsed.data;
  const adminClient = createAdminClient();

  const { data: template, error: templateError } = await adminClient
    .from("templates")
    .select("id, nama")
    .eq("slug", input.templateSlug)
    .eq("status_aktif", true)
    .maybeSingle();

  if (templateError || !template) {
    throw new OrderServiceError("Template tidak ditemukan atau tidak aktif", 400);
  }

  const templateRow = template as { id: string; nama: string };

  const { data, error } = await adminClient.rpc("create_order_atomic", {
    p_nama: input.namaPemesan,
    p_nomor_whatsapp: input.nomorWhatsApp,
    p_nomor_whatsapp_normalized: normalizeWhatsAppNumber(input.nomorWhatsApp),
    p_email: input.email,
    p_template_id: templateRow.id,
    p_nama_mempelai_wanita: input.namaMempelaiWanita,
    p_nama_mempelai_pria: input.namaMempelaiPria,
    p_tanggal_acara: input.tanggalAcara,
    p_kode_promo: input.kodePromo ?? null,
    p_catatan_pelanggan: input.catatan,
    p_sumber_order: source,
    p_nama_panggilan_wanita: input.namaPanggilanWanita,
    p_nama_panggilan_pria: input.namaPanggilanPria,
    p_jam_acara: input.jamAcara,
    p_nama_lokasi: input.namaLokasi,
    p_kota_acara: input.kotaAcara,
    p_detail_mempelai_acara: input.detailMempelaiAcara ?? {},
  });

  if (error || !data) {
    const message = error?.message ?? "Gagal membuat order";
    const isClientError =
      message.includes("Kode promo") || message.includes("Template");
    throw new OrderServiceError(
      message.includes("Kode promo") ? PROMO_FAILURE_MESSAGE : message,
      isClientError ? 400 : 500,
    );
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | CreateOrderAtomicRow
    | undefined;
  if (!row) {
    throw new OrderServiceError("Gagal membaca hasil pembuatan order", 500);
  }

  try {
    await sendNewOrderEmails({
      kodeOrder: row.kode_order,
      nomorInvoice: row.nomor_invoice,
      customerName: input.namaPemesan,
      customerEmail: input.email,
      customerWhatsApp: input.nomorWhatsApp,
      templateName: templateRow.nama,
      namaMempelaiWanita: input.namaMempelaiWanita,
      namaMempelaiPria: input.namaMempelaiPria,
      tanggalAcara: input.tanggalAcara,
      totalBayar: row.total_bayar,
      batasBayar: row.batas_bayar,
      trackingUrl: buildCheckoutPaymentPath(row.kode_order, row.tracking_token),
    });
  } catch (emailError) {
    console.error("Gagal memicu email order baru", {
      kodeOrder: row.kode_order,
      message: emailError instanceof Error ? emailError.message : String(emailError),
    });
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

  const [invoiceRes, paymentRes, testimonialRes, templateRes, customerRes] =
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
      adminClient
        .from("customers")
        .select("nama")
        .eq("id", order.customer_id)
        .maybeSingle(),
    ]);

  const invoice = (invoiceRes.data as InvoiceRow | null) ?? null;
  const customerRow = customerRes.data as Pick<CustomerRow, "nama"> | null;

  return {
    order,
    invoice,
    latestPayment: (paymentRes.data as PaymentRow | null) ?? null,
    testimonial: (testimonialRes.data as TestimonialRow | null) ?? null,
    templateName:
      (templateRes.data as { nama: string } | null)?.nama ?? "Undangan Digital",
    customerName: customerRow?.nama ?? invoice?.nama_pelanggan ?? "",
  };
}

export async function submitPaymentProofForOrder(
  kodeOrder: string,
  trackingToken: string,
  file: File,
): Promise<SubmitPaymentProofResult> {
  if (
    !isValidOrderCode(kodeOrder) ||
    !TRACKING_TOKEN_PATTERN.test(trackingToken)
  ) {
    throw new OrderServiceError("Order tidak ditemukan", 404);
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
    throw new OrderServiceError("Order tidak ditemukan", 404);
  }

  const order = orderData as OrderRow;

  if (order.status_order === "batal") {
    throw new OrderServiceError(ORDER_EXPIRED_MESSAGE, 409);
  }
  if (order.status_pembayaran === "lunas_terverifikasi") {
    throw new OrderServiceError("Pembayaran order ini sudah terverifikasi.", 409);
  }
  if (order.status_order !== "baru") {
    throw new OrderServiceError(
      "Status order ini tidak lagi menerima upload bukti bayar.",
      409,
    );
  }
  if (order.status_pembayaran === "bukti_diunggah") {
    throw new OrderServiceError(
      "Bukti bayar kamu sudah masuk dan sedang menunggu verifikasi admin.",
      409,
    );
  }

  const fileCheck = validatePaymentProofFile({
    size: file.size,
    type: file.type,
    name: file.name,
  });
  if (!fileCheck.valid) {
    throw new OrderServiceError(fileCheck.error, 400);
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!hasValidPaymentProofMagicBytes(buffer, file.type)) {
    throw new OrderServiceError(
      "Isi file bukti bayar tidak sesuai dengan format JPG, PNG, WEBP, atau PDF",
      400,
    );
  }

  const objectPath = buildPaymentProofObjectPath(order.kode_order, file.name);
  const { error: uploadError } = await adminClient.storage
    .from(STORAGE_BUCKETS.paymentProofs)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new OrderServiceError("Gagal mengunggah bukti bayar. Coba lagi.", 500);
  }

  const removeUploadedFile = async () => {
    await adminClient.storage
      .from(STORAGE_BUCKETS.paymentProofs)
      .remove([objectPath]);
  };

  const { data: paymentData, error: paymentError } = await adminClient
    .from("payments")
    .insert({
      order_id: order.id,
      nominal: order.total_bayar,
      metode: "QRIS",
      bukti_bayar_url: objectPath,
      status_verifikasi: "menunggu",
    })
    .select("id")
    .single();

  if (paymentError || !paymentData) {
    await removeUploadedFile();
    throw new OrderServiceError("Gagal menyimpan data pembayaran", 500);
  }

  const prevPaymentStatus = order.status_pembayaran;
  const { error: orderUpdateError } = await adminClient
    .from("orders")
    .update({ status_pembayaran: "bukti_diunggah" })
    .eq("id", order.id);

  if (orderUpdateError) {
    await adminClient.from("payments").delete().eq("id", paymentData.id);
    await removeUploadedFile();
    throw new OrderServiceError("Gagal memperbarui status pembayaran", 500);
  }

  const [invoiceUpdateRes, logInsertRes] = await Promise.all([
    adminClient
      .from("invoices")
      .update({ status_bayar: "bukti_diunggah" })
      .eq("order_id", order.id),
    adminClient.from("order_status_logs").insert({
      order_id: order.id,
      jenis: "status_pembayaran",
      dari_status: prevPaymentStatus,
      ke_status: "bukti_diunggah",
      diubah_oleh: "pelanggan",
      catatan: "Bukti bayar QRIS diunggah pelanggan",
    }),
  ]);

  if (invoiceUpdateRes.error) {
    console.error("Gagal memperbarui status invoice saat upload bukti", {
      orderId: order.id,
      message: invoiceUpdateRes.error.message,
    });
  }
  if (logInsertRes.error) {
    console.error("Gagal mencatat log upload bukti bayar", {
      orderId: order.id,
      message: logInsertRes.error.message,
    });
  }

  try {
    const [customerRes, templateRes] = await Promise.all([
      adminClient
        .from("customers")
        .select("nama")
        .eq("id", order.customer_id)
        .maybeSingle(),
      adminClient
        .from("templates")
        .select("nama")
        .eq("id", order.template_id)
        .maybeSingle(),
    ]);
    await sendPaymentProofUploadedEmail({
      kodeOrder: order.kode_order,
      templateName:
        (templateRes.data as { nama: string } | null)?.nama ?? "Undangan Digital",
      customerName:
        (customerRes.data as { nama: string } | null)?.nama ?? "Pelanggan",
      totalBayar: order.total_bayar,
    });
  } catch (emailError) {
    console.error("Gagal memicu email bukti bayar", {
      kodeOrder: order.kode_order,
      message: emailError instanceof Error ? emailError.message : String(emailError),
    });
  }

  return {
    paymentId: (paymentData as { id: string }).id,
    statusPembayaran: "bukti_diunggah",
    message: PAYMENT_UPLOADED_MESSAGE,
  };
}

export async function submitCustomerTestimonialForOrder(
  kodeOrder: string,
  trackingToken: string,
  rawInput: unknown,
): Promise<SubmitTestimonialResult> {
  if (
    !isValidOrderCode(kodeOrder) ||
    !TRACKING_TOKEN_PATTERN.test(trackingToken)
  ) {
    throw new OrderServiceError("Order tidak ditemukan", 404);
  }

  const parsed = testimonialInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Data testimoni tidak valid";
    throw new OrderServiceError(firstIssue, 400);
  }

  const adminClient = createAdminClient();
  const { data: orderData, error: orderError } = await adminClient
    .from("orders")
    .select("id")
    .eq("kode_order", kodeOrder)
    .eq("tracking_token", trackingToken)
    .maybeSingle();

  if (orderError || !orderData) {
    throw new OrderServiceError("Order tidak ditemukan", 404);
  }

  const { data, error } = await adminClient.rpc(
    "submit_or_update_customer_testimonial",
    {
      p_order_id: (orderData as { id: string }).id,
      p_tracking_token: trackingToken,
      p_rating: parsed.data.rating,
      p_ulasan: parsed.data.ulasan,
      p_nama_tampilan: parsed.data.namaTampilan,
    },
  );

  if (error || !data) {
    throw new OrderServiceError(
      error?.message ?? "Gagal menyimpan testimoni",
      409,
    );
  }

  return {
    testimonialId: String(data),
    statusModerasi: "menunggu_persetujuan",
    message: TESTIMONIAL_SUBMITTED_MESSAGE,
  };
}

export async function saveOrderSupplementaryDetails(
  kodeOrder: string,
  trackingToken: string,
  rawInput: unknown,
): Promise<void> {
  if (
    !isValidOrderCode(kodeOrder) ||
    !TRACKING_TOKEN_PATTERN.test(trackingToken)
  ) {
    throw new OrderServiceError("Order tidak ditemukan", 404);
  }

  const parsed = orderSupplementaryDetailsSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new OrderServiceError(
      parsed.error.issues[0]?.message ?? "Data lanjutan tidak valid",
      400,
    );
  }

  const adminClient = createAdminClient();
  const { data: orderData, error: orderError } = await adminClient
    .from("orders")
    .select("id, status_pembayaran")
    .eq("kode_order", kodeOrder)
    .eq("tracking_token", trackingToken)
    .maybeSingle();

  if (orderError || !orderData) {
    throw new OrderServiceError("Order tidak ditemukan", 404);
  }

  const order = orderData as { id: string; status_pembayaran: string };
  if (order.status_pembayaran !== "lunas_terverifikasi") {
    throw new OrderServiceError(
      "Data lanjutan dan amplop digital tamu hanya dapat diisi setelah pembayaran terverifikasi.",
      403,
    );
  }

  const { error: updateError } = await adminClient
    .from("orders")
    .update({
      detail_mempelai_acara: parsed.data.detailMempelaiAcara,
      amplop_digital_tamu: parsed.data.amplopDigitalTamu ?? null,
      diubah_pada: new Date().toISOString(),
    })
    .eq("id", order.id);

  if (updateError) {
    throw new OrderServiceError(
      "Gagal menyimpan data lanjutan. Pastikan migrasi database 0005 sudah diterapkan.",
      500,
    );
  }
}
