import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from "@/types/domain";

interface OrderStatusPillsProps {
  readonly statusOrder: OrderStatus;
  readonly statusPembayaran: PaymentStatus;
}

function getOrderTone(status: OrderStatus): string {
  if (status === "selesai") {
    return "bg-[var(--color-success-surface)] text-[var(--color-success)]";
  }
  if (status === "revisi") {
    return "bg-[var(--color-warning-surface)] text-[var(--color-warning)]";
  }
  if (status === "batal") {
    return "bg-[var(--color-error-surface)] text-[var(--color-error)]";
  }
  return "bg-[var(--color-info-surface)] text-[var(--color-info)]";
}

function getPaymentTone(status: PaymentStatus): string {
  if (status === "lunas_terverifikasi") {
    return "bg-[var(--color-success-surface)] text-[var(--color-success)]";
  }
  if (status === "bukti_ditolak") {
    return "bg-[var(--color-error-surface)] text-[var(--color-error)]";
  }
  return "bg-[var(--color-warning-surface)] text-[var(--color-warning)]";
}

export function OrderStatusPills({
  statusOrder,
  statusPembayaran,
}: OrderStatusPillsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-3.5">
        <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
          Status Order
        </p>
        <span
          className={`mt-2 inline-flex items-center rounded-[var(--radius-pill)] px-3 py-1 font-[family-name:var(--font-display)] text-[13px] font-semibold ${getOrderTone(statusOrder)}`}
        >
          {ORDER_STATUS_LABELS[statusOrder]}
        </span>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-3.5">
        <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
          Status Pembayaran
        </p>
        <span
          className={`mt-2 inline-flex items-center rounded-[var(--radius-pill)] px-3 py-1 font-[family-name:var(--font-display)] text-[13px] font-semibold ${getPaymentTone(statusPembayaran)}`}
        >
          {PAYMENT_STATUS_LABELS[statusPembayaran]}
        </span>
      </div>
    </div>
  );
}
