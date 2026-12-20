"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { OrderStatus, PaymentStatus } from "@/types/domain";
import { PaymentDeadlineCountdown } from "./PaymentDeadlineCountdown";

interface QrisPaymentCardProps {
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly totalBayar: number;
  readonly batasBayar: string;
  readonly statusOrder: OrderStatus;
  readonly statusPembayaran: PaymentStatus;
  readonly qrisImageUrl: string;
  readonly petunjukPembayaran: string;
  readonly completePath: string;
  readonly trackingPath: string;
  readonly waHref: string;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function QrisPaymentCard({
  kodeOrder,
  trackingToken,
  totalBayar,
  batasBayar,
  statusOrder,
  statusPembayaran,
  qrisImageUrl,
  petunjukPembayaran,
  completePath,
  trackingPath,
  waHref,
}: QrisPaymentCardProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file && file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      setErrorMessage("Pilih file bukti bayar terlebih dahulu");
      return;
    }

    setErrorMessage(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("token", trackingToken);
      formData.append("file", selectedFile);

      const response = await fetch(
        `/api/orders/${encodeURIComponent(kodeOrder)}/payment-proof`,
        {
          method: "POST",
          body: formData,
        },
      );
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { nextUrl: string };
      };
      if (!response.ok || !json.ok || !json.data) {
        setErrorMessage(json.error ?? "Gagal mengunggah bukti bayar.");
        return;
      }
      router.push(json.data.nextUrl);
    } catch {
      setErrorMessage("Terjadi gangguan koneksi. Coba lagi.");
    } finally {
      setUploading(false);
    }
  };

  const isExpiredOrCancelled = statusOrder === "batal";
  const isAlreadyUploaded = statusPembayaran === "bukti_diunggah";
  const isVerified = statusPembayaran === "lunas_terverifikasi";
  const isRejected = statusPembayaran === "bukti_ditolak";

  return (
    <section className="mx-auto mt-6 max-w-[520px] space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--color-hairline)] pb-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[22px] font-semibold text-[var(--color-ink)] sm:text-[26px]">
            Pembayaran
          </h1>
          <p className="mt-1 tabular-nums font-[family-name:var(--font-mono)] text-[14px] font-medium text-[var(--color-muted)]">
            {kodeOrder}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
            Total Bayar
          </p>
          <p className="tabular-nums font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-primary)]">
            {formatRupiah(totalBayar)}
          </p>
        </div>
      </div>

      {isExpiredOrCancelled ? (
        <div className="space-y-4">
          <p
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-surface)] px-4 py-3 text-[14px] font-medium leading-[1.55] text-[var(--color-error)]"
          >
            Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin
            via WhatsApp kalau kamu masih mau order.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full"
            >
              Konsultasi WA
            </a>
            <Link href={trackingPath} className="btn-secondary w-full">
              Lihat Status Order
            </Link>
          </div>
        </div>
      ) : isVerified || isAlreadyUploaded ? (
        <div className="space-y-4">
          <p className="rounded-[var(--radius-md)] bg-[var(--color-success-surface)] px-4 py-3 text-[14px] font-medium leading-[1.55] text-[var(--color-success)]">
            {isVerified
              ? "Pembayaran order ini sudah Lunas / Terverifikasi."
              : "Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok."}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href={completePath} className="btn-primary w-full">
              Lihat Konfirmasi Order
            </Link>
            <Link href={trackingPath} className="btn-secondary w-full">
              Cek Status Order
            </Link>
          </div>
        </div>
      ) : (
        <>
          {isRejected ? (
            <p
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--color-error)] bg-[var(--color-error-surface)] px-4 py-3 text-[14px] font-medium leading-[1.55] text-[var(--color-error)]"
            >
              Bukti bayar ditolak. Upload ulang bukti bayarnya, atau hubungi
              admin via WhatsApp.
            </p>
          ) : null}

          <PaymentDeadlineCountdown deadlineIso={batasBayar} />

          <p className="text-[14px] leading-[1.6] text-[var(--color-body)]">
            {petunjukPembayaran}
          </p>

          <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-mono-light)] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrisImageUrl}
              alt="QRIS resmi Nikahiya.id"
              className="mx-auto max-h-[420px] w-full object-contain"
            />
          </div>

          <p className="rounded-[var(--radius-md)] bg-[var(--color-surface-card)] px-4 py-3 text-[13px] leading-[1.55] text-[var(--color-muted)]">
            Pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai
            tidak bisa direfund. Jika Nikahiya yang membatalkan order,
            pembayaran dikembalikan penuh.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 border-t border-[var(--color-hairline)] pt-4">
            <div className="space-y-2">
              <label
                htmlFor="buktiBayar"
                className="block text-[14px] font-semibold text-[var(--color-ink)]"
              >
                Upload Bukti Bayar
              </label>
              <input
                id="buktiBayar"
                name="buktiBayar"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleFileChange}
                className="min-h-[44px] w-full cursor-pointer rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[14px] text-[var(--color-ink)] file:mr-3 file:min-h-[32px] file:rounded-[var(--radius-sm)] file:border-0 file:bg-[var(--color-surface-card)] file:px-3 file:py-1 file:text-[13px] file:font-semibold file:text-[var(--color-ink)]"
              />
              <p className="text-[12px] text-[var(--color-muted)]">
                Format: JPG, PNG, WEBP, atau PDF (maks. 5 MB).
              </p>
            </div>

            {selectedFile ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-3">
                <p className="truncate text-[13px] font-medium text-[var(--color-ink)]">
                  {selectedFile.name}
                </p>
                <p className="tabular-nums text-[12px] text-[var(--color-muted)]">
                  {formatFileSize(selectedFile.size)}
                </p>
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Preview bukti bayar"
                    className="mt-3 max-h-56 w-full rounded-[var(--radius-sm)] object-contain"
                  />
                ) : null}
              </div>
            ) : null}

            {errorMessage ? (
              <p
                role="alert"
                className="rounded-[var(--radius-md)] bg-[var(--color-error-surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--color-error)]"
              >
                {errorMessage}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:bg-[var(--color-primary-disabled)] disabled:text-[var(--color-muted)]"
            >
              {uploading ? "Mengirim..." : "Kirim Bukti Bayar"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
