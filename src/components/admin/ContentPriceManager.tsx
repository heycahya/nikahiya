"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { AdminContentSettingsData } from "@/lib/services/admin-dashboard";

interface ContentPriceManagerProps {
  readonly initial: AdminContentSettingsData;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[16px] text-[var(--color-ink)]";

export function ContentPriceManager({ initial }: ContentPriceManagerProps) {
  const router = useRouter();
  const [hargaNormal, setHargaNormal] = useState(initial.hargaNormal);
  const [landing, setLanding] = useState(initial.teksLanding);
  const [faqs, setFaqs] = useState(initial.teksFaq.map((f) => ({ ...f })));
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hargaNormal: Number(hargaNormal),
          teksLanding: landing,
          teksFaq: faqs,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal menyimpan konten & harga.");
        return;
      }
      setFeedback("Harga dan konten berhasil disimpan.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Konten &amp; Harga
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            Perubahan harga berlaku untuk order berikutnya (invoice lama tidak
            berubah).
          </p>
        </div>
        <Link href="/" target="_blank" className="btn-secondary">
          Pratinjau Landing Page
        </Link>
      </div>

      {feedback ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      <section className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          Harga Global &amp; Status Campaign
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="hargaNormal"
              className="text-[14px] font-semibold text-[var(--color-ink)]"
            >
              Harga Global (Rp)
            </label>
            <input
              id="hargaNormal"
              type="number"
              min={0}
              required
              value={hargaNormal}
              onChange={(e) => setHargaNormal(Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums font-[family-name:var(--font-mono)]`}
            />
          </div>
          <div className="rounded-[var(--radius-md)] bg-[var(--color-surface-card)] p-3 text-[13px]">
            <p className="font-semibold text-[var(--color-ink)]">
              Campaign Aktif
            </p>
            <p className="mt-1 text-[var(--color-muted)]">
              {initial.activeCampaignName ?? "Tidak ada campaign aktif."}
            </p>
            <Link
              href="/admin/promo"
              className="mt-2 inline-block font-semibold text-[var(--color-primary)] underline underline-offset-2"
            >
              Kelola di Promo / Campaign
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          Teks Dasar Landing Page
        </h2>
        <input
          aria-label="Hero Badge"
          value={landing.heroBadge}
          onChange={(e) => setLanding({ ...landing, heroBadge: e.target.value })}
          className={INPUT_CLASS}
        />
        <input
          aria-label="Hero Title"
          value={landing.heroTitle}
          onChange={(e) => setLanding({ ...landing, heroTitle: e.target.value })}
          className={INPUT_CLASS}
        />
        <textarea
          rows={2}
          aria-label="Hero Subtitle"
          value={landing.heroSubtitle}
          onChange={(e) =>
            setLanding({ ...landing, heroSubtitle: e.target.value })
          }
          className={INPUT_CLASS}
        />
        <input
          aria-label="Trust Strip"
          value={landing.trustStrip}
          onChange={(e) => setLanding({ ...landing, trustStrip: e.target.value })}
          className={INPUT_CLASS}
        />
        <textarea
          rows={3}
          aria-label="Intro Text"
          value={landing.introText}
          onChange={(e) => setLanding({ ...landing, introText: e.target.value })}
          className={INPUT_CLASS}
        />
        <input
          aria-label="CTA Akhir Title"
          value={landing.ctaEndTitle}
          onChange={(e) =>
            setLanding({ ...landing, ctaEndTitle: e.target.value })
          }
          className={INPUT_CLASS}
        />
        <input
          aria-label="CTA Akhir Subtitle"
          value={landing.ctaEndSubtitle}
          onChange={(e) =>
            setLanding({ ...landing, ctaEndSubtitle: e.target.value })
          }
          className={INPUT_CLASS}
        />
      </section>

      <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5">
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          FAQ ({faqs.length} Pertanyaan)
        </h2>
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-3"
          >
            <input
              aria-label={`Pertanyaan FAQ ${idx + 1}`}
              value={faq.pertanyaan}
              onChange={(e) => {
                const next = [...faqs];
                next[idx] = { ...faq, pertanyaan: e.target.value };
                setFaqs(next);
              }}
              className={INPUT_CLASS}
            />
            <textarea
              rows={2}
              aria-label={`Jawaban FAQ ${idx + 1}`}
              value={faq.jawaban}
              onChange={(e) => {
                const next = [...faqs];
                next[idx] = { ...faq, jawaban: e.target.value };
                setFaqs(next);
              }}
              className={INPUT_CLASS}
            />
          </div>
        ))}
      </section>

      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}
