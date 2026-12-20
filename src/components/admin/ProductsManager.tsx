"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { formatRupiah } from "@/lib/domain/pricing";
import type { AdminTemplateItem } from "@/lib/services/admin-dashboard";

interface ProductsManagerProps {
  readonly initialTemplates: readonly AdminTemplateItem[];
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[16px] text-[var(--color-ink)]";

export function ProductsManager({ initialTemplates }: ProductsManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [form, setForm] = useState({
    nama: "",
    slug: "",
    deskripsi: "",
    gambarPreview: "/assets/images/og-social-card.png",
    linkDemo: "",
    badge: "",
    urutanTampil: 0,
    statusAktif: true,
  });

  const startCreate = () => {
    setEditingId(null);
    setForm({
      nama: "",
      slug: "",
      deskripsi: "",
      gambarPreview: "/assets/images/og-social-card.png",
      linkDemo: "",
      badge: "",
      urutanTampil: initialTemplates.length + 1,
      statusAktif: true,
    });
    setShowForm(true);
    setFeedback(null);
  };

  const startEdit = (item: AdminTemplateItem) => {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      slug: item.slug,
      deskripsi: item.deskripsi,
      gambarPreview: item.gambarPreview,
      linkDemo: item.linkDemo,
      badge: item.badge ?? "",
      urutanTampil: item.urutanTampil,
      statusAktif: item.statusAktif,
    });
    setShowForm(true);
    setFeedback(null);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("bucket", "template-covers");
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: { publicUrl: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setFeedback(json.error ?? "Gagal mengunggah cover.");
        return;
      }
      setForm((prev) => ({ ...prev, gambarPreview: json.data!.publicUrl }));
      setFeedback("Cover berhasil diunggah.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const endpoint = editingId
        ? `/api/admin/templates/${editingId}`
        : "/api/admin/templates";
      const res = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          badge: form.badge.trim() || null,
          urutanTampil: Number(form.urutanTampil) || 0,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal menyimpan produk.");
        return;
      }
      setShowForm(false);
      setFeedback(editingId ? "Produk diperbarui." : "Produk ditambahkan.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (item: AdminTemplateItem) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/templates/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusAktif: !item.statusAktif }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
            Produk
          </h1>
          <p className="text-[14px] text-[var(--color-muted)]">
            Harga seluruh theme mengikuti harga global di menu Konten &amp; Harga.
          </p>
        </div>
        <button type="button" onClick={startCreate} className="btn-primary">
          Tambah Produk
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
          <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)] sm:col-span-2">
            {editingId ? "Edit Produk" : "Tambah Produk"}
          </h2>
          <input
            required
            placeholder="Nama Theme"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Slug (huruf kecil & tanda hubung)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            type="url"
            placeholder="Link Demo Live (https://...)"
            value={form.linkDemo}
            onChange={(e) => setForm({ ...form, linkDemo: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            placeholder="Badge (opsional, kosongkan bila tidak ada)"
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="URL Gambar Cover"
            value={form.gambarPreview}
            onChange={(e) => setForm({ ...form, gambarPreview: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            type="number"
            min={0}
            placeholder="Urutan Tampil"
            value={form.urutanTampil}
            onChange={(e) =>
              setForm({ ...form, urutanTampil: Number(e.target.value) })
            }
            className={INPUT_CLASS}
          />
          <div className="space-y-1 sm:col-span-2">
            <label className="text-[13px] font-medium text-[var(--color-muted)]">
              Upload Cover Baru (JPG/PNG/WEBP/AVIF, maks. 2 MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleUpload}
              className={INPUT_CLASS}
            />
          </div>
          <textarea
            rows={2}
            placeholder="Deskripsi"
            value={form.deskripsi}
            onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
            className={`${INPUT_CLASS} sm:col-span-2`}
          />
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? "Menyimpan..." : "Simpan Produk"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn-secondary"
            >
              Batal
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {initialTemplates.map((t) => (
          <article
            key={t.id}
            className="flex flex-col space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-4"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.gambarPreview}
                alt={t.nama}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)]">
                  {t.nama}
                </h2>
                <p className="font-[family-name:var(--font-mono)] text-[12px] text-[var(--color-muted)]">
                  {t.slug}
                </p>
              </div>
              <span
                className={`rounded-[var(--radius-pill)] px-2.5 py-1 text-[11px] font-semibold ${
                  t.statusAktif
                    ? "bg-[var(--color-success-surface)] text-[var(--color-success)]"
                    : "bg-[var(--color-surface-card)] text-[var(--color-muted)]"
                }`}
              >
                {t.statusAktif ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="tabular-nums font-bold text-[var(--color-ink)]">
                {formatRupiah(t.hargaGlobal)}
              </span>
              <span className="text-[var(--color-muted)]">
                {t.ratingAverage !== null
                  ? `Rating ${t.ratingAverage.toFixed(1)} (${t.ratingCount})`
                  : "Belum ada rating"}
              </span>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => startEdit(t)}
                className="btn-secondary w-full"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => toggleActive(t)}
                className="btn-secondary w-full"
              >
                {t.statusAktif ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
