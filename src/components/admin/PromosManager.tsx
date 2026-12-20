"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminPromoItem } from "@/lib/services/admin-dashboard";

interface PromosManagerProps {
  readonly initialPromos: readonly AdminPromoItem[];
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[16px] text-[var(--color-ink)]";

export function PromosManager({ initialPromos }: PromosManagerProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [form, setForm] = useState({
    namaCampaign: "",
    kode: "",
    deskripsi: "",
    jenisPotongan: "nominal" as "nominal" | "persen",
    nilaiPotongan: 10000,
    kuota: "",
    berlakuDari: "",
    berlakuSampai: "",
    statusAktif: false,
    setAsStorefrontActive: false,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaCampaign: form.namaCampaign,
          kode: form.kode.trim() || null,
          deskripsi: form.deskripsi,
          jenisPotongan: form.jenisPotongan,
          nilaiPotongan: Number(form.nilaiPotongan),
          kuota: form.kuota.trim() ? Number(form.kuota) : null,
          berlakuDari: form.berlakuDari,
          berlakuSampai: form.berlakuSampai,
          statusAktif: form.statusAktif,
          setAsStorefrontActive: form.setAsStorefrontActive,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal membuat campaign.");
        return;
      }
      setShowForm(false);
      setFeedback("Campaign berhasil dibuat.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const patchPromo = async (id: string, payload: Record<string, unknown>) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/promos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal mengubah campaign.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const deletePromo = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/promos/${id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal menghapus campaign.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Promo / Campaign
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            Default launch tanpa campaign aktif. Aktifkan hanya saat ada promo resmi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary"
        >
          {showForm ? "Tutup Form" : "Buat Campaign"}
        </button>
      </div>

      {feedback ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5 sm:grid-cols-2"
        >
          <input
            required
            placeholder="Nama Campaign"
            value={form.namaCampaign}
            onChange={(e) => setForm({ ...form, namaCampaign: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            placeholder="Kode Promo (opsional)"
            value={form.kode}
            onChange={(e) => setForm({ ...form, kode: e.target.value })}
            className={INPUT_CLASS}
          />
          <select
            value={form.jenisPotongan}
            onChange={(e) =>
              setForm({
                ...form,
                jenisPotongan: e.target.value as "nominal" | "persen",
              })
            }
            className={INPUT_CLASS}
          >
            <option value="nominal">Nominal (Rp)</option>
            <option value="persen">Persen (%)</option>
          </select>
          <input
            required
            type="number"
            min={1}
            placeholder="Nilai Potongan"
            value={form.nilaiPotongan}
            onChange={(e) =>
              setForm({ ...form, nilaiPotongan: Number(e.target.value) })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            type="datetime-local"
            aria-label="Berlaku Dari"
            value={form.berlakuDari}
            onChange={(e) => setForm({ ...form, berlakuDari: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            type="datetime-local"
            aria-label="Berlaku Sampai"
            value={form.berlakuSampai}
            onChange={(e) => setForm({ ...form, berlakuSampai: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            type="number"
            min={1}
            placeholder="Kuota (opsional)"
            value={form.kuota}
            onChange={(e) => setForm({ ...form, kuota: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            placeholder="Deskripsi singkat"
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            className={INPUT_CLASS}
          />
          <label className="flex min-h-[44px] items-center gap-2 text-[14px] text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={form.statusAktif}
              onChange={(e) =>
                setForm({ ...form, statusAktif: e.target.checked })
              }
            />
            Aktifkan campaign
          </label>
          <label className="flex min-h-[44px] items-center gap-2 text-[14px] text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={form.setAsStorefrontActive}
              onChange={(e) =>
                setForm({ ...form, setAsStorefrontActive: e.target.checked })
              }
            />
            Tampilkan di katalog / storefront
          </label>
          <button
            type="submit"
            disabled={busy}
            className="btn-primary sm:col-span-2 sm:w-auto"
          >
            Simpan Campaign
          </button>
        </form>
      ) : null}

      {initialPromos.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-6 text-center text-[14px] text-[var(--color-muted)]">
          Belum ada campaign atau kode promo.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {initialPromos.map((p) => (
            <article
              key={p.id}
              className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
                    {p.namaCampaign}
                  </h2>
                  <p className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--color-muted)]">
                    {p.kode ? `Kode: ${p.kode}` : "Otomatis tanpa kode"}
                  </p>
                </div>
                <span
                  className={`rounded-[var(--radius-pill)] px-2.5 py-1 text-[11px] font-semibold ${
                    p.statusAktif
                      ? "bg-[var(--color-success-surface)] text-[var(--color-success)]"
                      : "bg-[var(--color-surface-card)] text-[var(--color-muted)]"
                  }`}
                >
                  {p.statusAktif ? "Aktif" : "Nonaktif"}
                </span>
              </div>

              <p className="tabular-nums text-[15px] font-bold text-[var(--color-primary)]">
                Potongan:{" "}
                {p.jenisPotongan === "persen"
                  ? `${p.nilaiPotongan}%`
                  : formatRupiah(p.nilaiPotongan)}
              </p>
              <p className="tabular-nums text-[13px] text-[var(--color-muted)]">
                Kuota: {p.kuotaTerpakai} / {p.kuota ?? "Tanpa batas"}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    patchPromo(p.id, { statusAktif: !p.statusAktif })
                  }
                  className="btn-secondary"
                >
                  {p.statusAktif ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  type="button"
                  disabled={busy || !p.statusAktif}
                  onClick={() =>
                    patchPromo(p.id, {
                      setAsStorefrontActive: !p.isStorefrontActive,
                    })
                  }
                  className="btn-secondary disabled:opacity-50"
                >
                  {p.isStorefrontActive ? "Lepas dari Katalog" : "Pasang di Katalog"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => deletePromo(p.id)}
                  className="btn-secondary"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
