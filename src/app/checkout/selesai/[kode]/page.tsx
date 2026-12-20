import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { OrderConfirmationCard } from "@/components/checkout/OrderConfirmationCard";
import { buildWhatsAppUrl } from "@/config/site";
import {
  buildInvoicePdfPath,
  buildTrackingPath,
} from "@/lib/domain/invoice";
import { getOrderTrackingByToken } from "@/lib/services/orders";
import { getPublicSiteSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Diterima",
  robots: { index: false, follow: false },
};

interface CompletePageProps {
  readonly params: Promise<{ kode: string }>;
  readonly searchParams: Promise<{ token?: string | string[] }>;
}

export default async function CheckoutCompletePage({
  params,
  searchParams,
}: CompletePageProps) {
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
        <div className="mx-auto max-w-[600px]">
          <CheckoutStepper currentStep={3} />
        </div>

        <OrderConfirmationCard
          kodeOrder={detail.order.kode_order}
          nomorInvoice={
            detail.invoice?.nomor_invoice ?? `INV/${detail.order.kode_order}`
          }
          trackingPath={buildTrackingPath(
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
          statusPembayaran={detail.order.status_pembayaran}
        />
      </div>
    </section>
  );
}
