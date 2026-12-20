"use client";

import { useState, type FormEvent } from "react";
import { getInitials } from "@/lib/domain/initials";
import {
  canCustomerSubmitOrEditTestimonial,
  DISPLAY_NAME_MAX_LENGTH,
  TESTIMONIAL_MAX_LENGTH,
} from "@/lib/domain/order";
import {
  TESTIMONIAL_STATUS_LABELS,
  type OrderStatus,
  type TestimonialStatus,
} from "@/types/domain";

export interface ExistingTestimonialData {
  readonly rating: number;
  readonly ulasan: string;
  readonly namaTampilan: string;
  readonly statusModerasi: TestimonialStatus;
}

interface TestimonialFormProps {
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly orderStatus: OrderStatus;
  readonly defaultDisplayName: string;
  readonly existingTestimonial: ExistingTestimonialData | null;
}

export function TestimonialForm({
  kodeOrder,
  trackingToken,
  orderStatus,
  defaultDisplayName,
  existingTestimonial,
}: TestimonialFormProps) {
  const [rating, setRating] = useState<number>(
    existingTestimonial?.rating ?? 0,
  );
  const [ulasan, setUlasan] = useState<string>(
    existingTestimonial?.ulasan ?? "",
  );
  const [namaTampilan, setNamaTampilan] = useState<string>(
    existingTestimonial?.namaTampilan ?? defaultDisplayName,
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hasExisting, setHasExisting] = useState<boolean>(
    existingTestimonial !== null,
  );

  if (orderStatus !== "selesai") {
    return null;
  }

  const canEdit = canCustomerSubmitOrEditTestimonial(
    orderStatus,
    existingTestimonial?.statusModerasi ?? null,
  );

  if (!canEdit && existingTestimonial) {
    return (
      <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-[20px] font-semibold text-[var(--color-ink)]">
            Testimoni Kamu
          </h2>
          <span className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-surface-card)] px-3 py-1 text-[12px] font-semibold text-[var(--color-ink)]">
            {TESTIMONIAL_STATUS_LABELS[existingTestimonial.statusModerasi]}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-card)] font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-primary)]"
          >
            {getInitials(existingTestimonial.namaTampilan)}
          </span>
          <div>
            <p className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)]">
              {existingTestimonial.namaTampilan}
            </p>
            <p className="tabular-nums text-[13px] text-[var(--color-muted)]">
              Rating {existingTestimonial.rating} / 5
            </p>
          </div>
        </div>

        <p className="mt-3 text-[14px] leading-[1.6] text-[var(--color-body)]">
          {existingTestimonial.ulasan}
        </p>

        <p className="mt-4 rounded-[var(--radius-md)] bg-[var(--color-surface-card)] px-3.5 py-2.5 text-[13px] text-[var(--color-muted)]">
          Kamu masih bisa ubah rating, ulasan, dan nama tampilan selama
          testimonimu belum dicek admin. Setelah dicek, hubungi admin via
          WhatsApp kalau mau mengubahnya.
        </p>
      </section>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (rating < 1 || rating > 5) {
      setErrorMessage("Pilih rating bintang 1 sampai 5 terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(kodeOrder)}/testimonial`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: trackingToken,
            rating,
            ulasan,
            namaTampilan,
          }),
        },
      );
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { message: string };
      };
      if (!response.ok || !json.ok || !json.data) {
        setErrorMessage(json.error ?? "Gagal mengirim testimoni.");
        return;
      }
      setHasExisting(true);
      setSuccessMessage(json.data.message);
    } catch {
      setErrorMessage("Terjadi gangguan koneksi. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
      <h2 className="font-[family-name:var(--font-display)] text-[20px] font-semibold text-[var(--color-ink)]">
        Kasih rating buat undanganmu
      </h2>
      <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--color-body)]">
        Ceritain pengalamanmu pesan di Nikahiya. Testimonimu tampil di website
        setelah admin cek dulu.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="space-y-2">
          <span className="block text-[14px] font-semibold text-[var(--color-ink)]">
            Rating
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => {
              const isSelected = star <= rating;
              return (
                <button
                  key={star}
                  type="button"
                  aria-label={`Beri rating ${star} dari 5`}
                  aria-pressed={rating === star}
                  onClick={() => setRating(star)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] transition-colors hover:bg-[var(--color-surface-card)]"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill={isSelected ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                    className={
                      isSelected
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-muted-soft)]"
                    }
                  >
                    <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.31l-5.8 3.06 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="ulasan"
              className="text-[14px] font-semibold text-[var(--color-ink)]"
            >
              Ulasan (maks. 300 karakter)
            </label>
            <span className="tabular-nums text-[12px] text-[var(--color-muted)]">
              {ulasan.length}/{TESTIMONIAL_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="ulasan"
            name="ulasan"
            required
            rows={4}
            maxLength={TESTIMONIAL_MAX_LENGTH}
            value={ulasan}
            onChange={(e) => setUlasan(e.target.value)}
            className="w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="namaTampilan"
            className="block text-[14px] font-semibold text-[var(--color-ink)]"
          >
            Nama yang ditampilkan
          </label>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-card)] font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-primary)]"
            >
              {getInitials(namaTampilan)}
            </span>
            <input
              id="namaTampilan"
              name="namaTampilan"
              type="text"
              required
              maxLength={DISPLAY_NAME_MAX_LENGTH}
              value={namaTampilan}
              onChange={(e) => setNamaTampilan(e.target.value)}
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] bg-[var(--color-error-surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--color-error)]"
          >
            {errorMessage}
          </p>
        ) : null}

        {successMessage ? (
          <p
            role="status"
            className="rounded-[var(--radius-md)] bg-[var(--color-success-surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--color-success)]"
          >
            {successMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Mengirim..."
            : hasExisting
              ? "Perbarui Testimoni"
              : "Kirim Testimoni"}
        </button>

        <p className="text-[13px] leading-[1.55] text-[var(--color-muted)]">
          Kamu masih bisa ubah rating, ulasan, dan nama tampilan selama
          testimonimu belum dicek admin. Setelah dicek, hubungi admin via
          WhatsApp kalau mau mengubahnya.
        </p>
      </form>
    </section>
  );
}
