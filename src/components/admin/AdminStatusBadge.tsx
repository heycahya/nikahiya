import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  TESTIMONIAL_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
  type PaymentVerificationStatus,
  type TestimonialStatus,
} from "@/types/domain";

const VERIFICATION_LABELS: Readonly<Record<PaymentVerificationStatus, string>> = {
  menunggu: "Bukti Diunggah",
  terverifikasi: "Lunas / Terverifikasi",
  ditolak: "Bukti Ditolak",
};

function badgeClass(tone: "info" | "warning" | "success" | "error"): string {
  const base =
    "inline-flex items-center whitespace-nowrap rounded-[var(--radius-pill)] px-2.5 py-1 font-[family-name:var(--font-display)] text-[12px] font-semibold";
  if (tone === "success") {
    return `${base} bg-[var(--color-success-surface)] text-[var(--color-success)]`;
  }
  if (tone === "warning") {
    return `${base} bg-[var(--color-warning-surface)] text-[var(--color-warning)]`;
  }
  if (tone === "error") {
    return `${base} bg-[var(--color-error-surface)] text-[var(--color-error)]`;
  }
  return `${base} bg-[var(--color-info-surface)] text-[var(--color-info)]`;
}

export function OrderStatusBadge({ status }: { readonly status: OrderStatus }) {
  const tone =
    status === "selesai"
      ? "success"
      : status === "revisi"
        ? "warning"
        : status === "batal"
          ? "error"
          : "info";
  return <span className={badgeClass(tone)}>{ORDER_STATUS_LABELS[status]}</span>;
}

export function PaymentStatusBadge({ status }: { readonly status: PaymentStatus }) {
  const tone =
    status === "lunas_terverifikasi"
      ? "success"
      : status === "bukti_ditolak"
        ? "error"
        : "warning";
  return <span className={badgeClass(tone)}>{PAYMENT_STATUS_LABELS[status]}</span>;
}

export function PaymentVerificationBadge({
  status,
}: {
  readonly status: PaymentVerificationStatus;
}) {
  const tone =
    status === "terverifikasi"
      ? "success"
      : status === "ditolak"
        ? "error"
        : "warning";
  return <span className={badgeClass(tone)}>{VERIFICATION_LABELS[status]}</span>;
}

export function TestimonialStatusBadge({
  status,
}: {
  readonly status: TestimonialStatus;
}) {
  const tone =
    status === "disetujui"
      ? "success"
      : status === "ditolak"
        ? "error"
        : "warning";
  return (
    <span className={badgeClass(tone)}>{TESTIMONIAL_STATUS_LABELS[status]}</span>
  );
}
