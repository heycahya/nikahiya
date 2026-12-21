import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderTrackingView } from "@/components/order/OrderTrackingView";
import { buildWhatsAppUrl } from "@/config/site";
import {
  buildCheckoutPaymentPath,
  buildInvoicePdfPath,
} from "@/lib/domain/invoice";
import { getOrderTrackingByToken } from "@/lib/services/orders";
import { getPublicSiteSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Status Order",
  robots: { index: false, follow: false },
};

interface OrderTrackingPageProps {
  readonly params: Promise<{ kode: string }>;
  readonly searchParams: Promise<{ token?: string | string[] }>;
}

export default async function OrderTrackingPage({
  params,
  searchParams,
}: OrderTrackingPageProps) {
  const { kode } = await params;
  const query = await searchParams;
  const token = (Array.isArray(query.token) ? query.token[0] : query.token)?.trim() ?? "";
  let kodeOrder: string;
  try {
    kodeOrder = decodeURIComponent(kode);
  } catch {
    notFound();
  }

  const [detail, settings] = await Promise.all([
    getOrderTrackingByToken(kodeOrder, token),
    getPublicSiteSettings(),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <section className="bg-[var(--color-canvas)] py-10 md:py-16">
      <div className="container-page">
        <OrderTrackingView
          kodeOrder={detail.order.kode_order}
          trackingToken={detail.order.tracking_token}
          statusOrder={detail.order.status_order}
          statusPembayaran={detail.order.status_pembayaran}
          batasBayar={detail.order.batas_bayar}
          templateName={detail.templateName}
          customerName={detail.customerName}
          namaMempelaiWanita={detail.order.nama_mempelai_wanita}
          namaMempelaiPria={detail.order.nama_mempelai_pria}
          tanggalAcara={detail.order.tanggal_acara}
          linkAktifSampai={detail.order.link_aktif_sampai}
          linkUndanganFinal={detail.order.link_undangan_final}
          linkNonaktifPada={detail.order.link_nonaktif_pada}
          invoice={
            detail.invoice
              ? {
                  nomorInvoice: detail.invoice.nomor_invoice,
                  dibuatPada: detail.invoice.dibuat_pada,
                  namaPelanggan: detail.invoice.nama_pelanggan,
                  template: detail.invoice.template,
                  harga: detail.invoice.harga,
                  potonganPromo: detail.invoice.potongan_promo,
                  totalBayar: detail.invoice.total_bayar,
                  statusBayar: detail.invoice.status_bayar,
                }
              : null
          }
          paymentPath={buildCheckoutPaymentPath(
            detail.order.kode_order,
            detail.order.tracking_token,
          )}
          invoicePdfPath={buildInvoicePdfPath(
            detail.order.kode_order,
            detail.order.tracking_token,
          )}
          waHref={buildWhatsAppUrl(
            detail.templateName,
            settings.nomorWhatsAppOrder,
          )}
          detailMempelaiAcara={detail.order.detail_mempelai_acara ?? null}
          amplopDigitalTamu={detail.order.amplop_digital_tamu ?? null}
          existingTestimonial={
            detail.testimonial
              ? {
                  rating: detail.testimonial.rating,
                  ulasan: detail.testimonial.ulasan,
                  namaTampilan: detail.testimonial.nama_tampilan,
                  statusModerasi: detail.testimonial.status_moderasi,
                }
              : null
          }
        />
      </div>
    </section>
  );
}
