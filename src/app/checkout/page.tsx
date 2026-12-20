import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutDataForm } from "@/components/checkout/CheckoutDataForm";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { getActiveCheckoutContext } from "@/lib/services/orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

interface CheckoutPageProps {
  readonly searchParams: Promise<{ theme?: string | string[] }>;
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const params = await searchParams;
  const themeParam = Array.isArray(params.theme) ? params.theme[0] : params.theme;
  const context = await getActiveCheckoutContext(themeParam);

  return (
    <section className="bg-[var(--color-canvas)] py-10 md:py-16">
      <div className="container-page">
        <CheckoutStepper currentStep={1} />

        <div className="mt-6">
          <h1
            className="font-[family-name:var(--font-display)] font-bold text-[var(--color-ink)]"
            style={{
              fontSize: "var(--text-display-lg-size)",
              lineHeight: "var(--text-display-lg-leading)",
              letterSpacing: "var(--text-display-lg-tracking)",
            }}
          >
            Checkout
          </h1>
        </div>

        {context.template ? (
          <CheckoutDataForm
            template={context.template}
            hargaNormal={context.hargaNormal}
            autoCampaign={context.activeCampaign}
          />
        ) : (
          <div className="mt-6 max-w-xl space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
              Tema belum dipilih atau tidak tersedia
            </h2>
            <p className="text-[14px] leading-[1.6] text-[var(--color-body)]">
              Pilih tema undangan terlebih dahulu dari katalog, lalu klik Beli
              untuk melanjutkan checkout.
            </p>
            <Link href="/#produk" className="btn-primary w-full sm:w-auto">
              Lihat Tema
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
