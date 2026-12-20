import Link from "next/link";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/AdminStatusBadge";
import { requireAdminUser } from "@/lib/auth/admin";
import { formatRupiah } from "@/lib/domain/pricing";
import { getAdminSummary } from "@/lib/services/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminSummaryPage() {
  await requireAdminUser();
  const summary = await getAdminSummary();

  const statCards = [
    {
      label: "Order Baru",
      value: String(summary.orderBaru),
      href: "/admin/order?status=baru",
    },
    {
      label: "Order Dikerjakan",
      value: String(summary.orderDikerjakan),
      href: "/admin/order?status=dikerjakan",
    },
    {
      label: "Order Selesai",
      value: String(summary.orderSelesai),
      href: "/admin/order?status=selesai",
    },
    {
      label: "Menunggu Verifikasi Pembayaran",
      value: String(summary.pendingPayments),
      href: "/admin/pembayaran?status=menunggu",
    },
    {
      label: "Testimoni Menunggu Persetujuan",
      value: String(summary.pendingTestimonials),
      href: "/admin/testimoni?status=menunggu_persetujuan",
    },
    {
      label: "Pemasukan Hari Ini",
      value: formatRupiah(summary.incomeToday),
      href: "/admin/keuangan?period=harian",
    },
    {
      label: "Pemasukan Bulan Ini",
      value: formatRupiah(summary.incomeThisMonth),
      href: "/admin/keuangan?period=bulanan",
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Ringkasan
        </h1>
        <p className="text-[14px] text-[var(--color-muted)]">
          Pantau order, antrean verifikasi pembayaran, moderasi testimoni, dan
          pemasukan terverifikasi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="flex min-h-[104px] flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4 transition-colors hover:bg-[var(--color-surface-card)]"
          >
            <p className="text-[13px] font-medium text-[var(--color-muted)]">
              {card.label}
            </p>
            <p className="mt-2 tabular-nums font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
            Campaign Aktif
          </h2>
          <Link
            href="/admin/promo"
            className="text-[13px] font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >
            Kelola Promo / Campaign
          </Link>
        </div>
        {summary.activeCampaign ? (
          <div className="mt-3 text-[14px] text-[var(--color-body)]">
            <p className="font-semibold text-[var(--color-ink)]">
              {summary.activeCampaign.namaCampaign}
              {summary.activeCampaign.kode
                ? ` (${summary.activeCampaign.kode})`
                : ""}
            </p>
            <p className="tabular-nums text-[13px] text-[var(--color-muted)]">
              Kuota terpakai: {summary.activeCampaign.kuotaTerpakai} /{" "}
              {summary.activeCampaign.kuota ?? "Tanpa batas"}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-[14px] text-[var(--color-muted)]">
            Tidak ada campaign aktif.
          </p>
        )}
      </section>

      <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
            Order Terbaru
          </h2>
          <Link
            href="/admin/order"
            className="text-[13px] font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >
            Lihat Semua Order
          </Link>
        </div>
        {summary.recentOrders.length === 0 ? (
          <p className="mt-3 text-[14px] text-[var(--color-muted)]">
            Belum ada order masuk.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--color-hairline-soft)]">
            {summary.recentOrders.map((order) => (
              <li key={order.id} className="py-3">
                <Link
                  href={`/admin/order?detail=${encodeURIComponent(order.id)}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] p-1 transition-colors hover:bg-[var(--color-surface-card)]"
                >
                  <div>
                    <p className="tabular-nums font-[family-name:var(--font-mono)] text-[13px] font-semibold text-[var(--color-ink)]">
                      {order.kodeOrder}
                    </p>
                    <p className="text-[13px] text-[var(--color-muted)]">
                      {order.customerName} · {order.templateName}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums text-[14px] font-bold text-[var(--color-primary)]">
                      {formatRupiah(order.totalBayar)}
                    </span>
                    <OrderStatusBadge status={order.statusOrder} />
                    <PaymentStatusBadge status={order.statusPembayaran} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
