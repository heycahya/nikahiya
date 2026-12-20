import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { QrisPaymentCard } from "@/components/checkout/QrisPaymentCard";
import { buildWhatsAppUrl } from "@/config/site";
import {
  buildCheckoutCompletePath,
  buildTrackingPath,
} from "@/lib/domain/invoice";
import { getOrderTrackingByToken } from "@/lib/services/orders";
import { getPublicSiteSettings } from "@/lib/services/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pembayaran",
  robots: { index: false, follow: false },
};

interface PaymentPageProps {
  readonly params: Promise<{ kode: string }>;
  readonly searchParams: Promise<{ token?: string | string[] }>;
}

export default async function CheckoutPaymentPage({
  params,
  searchParams,
}: PaymentPageProps) {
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
        <div className="mx-auto max-w-[520px]">
          <CheckoutStepper currentStep={2} />
        </div>

        <QrisPaymentCard
          kodeOrder={detail.order.kode_order}
          trackingToken={detail.order.tracking_token}
          totalBayar={detail.order.total_bayar}
          batasBayar={detail.order.batas_bayar}
          statusOrder={detail.order.status_order}
          statusPembayaran={detail.order.status_pembayaran}
          qrisImageUrl={settings.qrisImageUrl}
          petunjukPembayaran={settings.petunjukPembayaran}
          completePath={buildCheckoutCompletePath(
            detail.order.kode_order,
            detail.order.tracking_token,
          )}
          trackingPath={buildTrackingPath(
            detail.order.kode_order,
            detail.order.tracking_token,
          )}
          waHref={buildWhatsAppUrl(
            detail.templateName,
            settings.nomorWhatsAppOrder,
          )}
        />
      </div>
    </section>
  );
}
