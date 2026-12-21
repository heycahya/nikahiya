"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import type { MediaPartnerItem } from "@/lib/services/media-partners";

interface MediaPartnersManagerProps {
  readonly initialPartners: readonly MediaPartnerItem[];
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3.5 py-2 text-[14px] text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none";

export function MediaPartnersManager({
  initialPartners,
}: MediaPartnersManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [kategori, setKategori] = useState("");
  const [urutanTampil, setUrutanTampil] = useState("0");
  const [statusAktif, setStatusAktif] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setNama("");
    setLogoUrl("");
    setLinkUrl("");
    setKategori("");
    setUrutanTampil("0");
    setStatusAktif(true);
  };

  const startEdit = (partner: MediaPartnerItem) => {
    setEditingId(partner.id);
    setNama(partner.nama);
    setLogoUrl(partner.logoUrl);
    setLinkUrl(partner.linkUrl ?? "");
    setKategori(partner.kategori ?? "");
    setUrutanTampil(String(partner.urutanTampil));
    setStatusAktif(partner.statusAktif);
    setFeedback(null);
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("bucket", "site-assets");
      formData.append("file", file);
      const res = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: { publicUrl?: string; url?: string };
      };
      const uploadedUrl = json.data?.publicUrl ?? json.data?.url ?? "";
      if (!res.ok || !json.ok || !uploadedUrl) {
        setFeedback({ type: "err", text: json.error ?? "Gagal mengunggah logo." });
        return;
      }
      setLogoUrl(uploadedUrl);
      setFeedback({ type: "ok", text: "Logo berhasil diunggah." });
    } catch {
      setFeedback({ type: "err", text: "Terjadi gangguan jaringan saat upload." });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        nama,
        logoUrl,
        linkUrl: linkUrl.trim() || null,
        kategori: kategori.trim() || null,
        urutanTampil: Number(urutanTampil) || 0,
        statusAktif,
      };
      const res = await fetch(
        editingId ? `/api/admin/partners/${editingId}` : "/api/admin/partners",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json.error ?? "Gagal menyimpan media partner." });
        return;
      }
      setFeedback({
        type: "ok",
        text: editingId ? "Media partner diperbarui." : "Media partner ditambahkan.",
      });
      resetForm();
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Tidak dapat terhubung ke server." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (partner: MediaPartnerItem) => {
    const res = await fetch(`/api/admin/partners/${partner.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ statusAktif: !partner.statusAktif }),
    });
    if (res.ok) router.refresh();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/partners/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (editingId === id) resetForm();
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[22px] font-bold text-[var(--color-ink)]">
          Media Partner
        </h1>
        <p className="mt-1 text-[14px] text-[var(--color-muted)]">
          Section Media Partner di landing page otomatis disembunyikan bila belum ada partner aktif.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5 shadow-[var(--shadow-xs)]"
      >
        <h2 className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-[var(--color-ink)]">
          {editingId ? "Edit Media Partner" : "Tambah Media Partner"}
        </h2>

        {feedback ? (
          <p
            className={`rounded-[var(--radius-md)] px-3.5 py-2.5 text-[13px] font-medium ${
              feedback.type === "ok"
                ? "bg-[var(--color-success-surface)] text-[var(--color-success)]"
                : "bg-[var(--color-error-surface)] text-[var(--color-error)]"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="partner-nama" className="block text-[13px] font-semibold text-[var(--color-ink)]">
              Nama Partner *
            </label>
            <input
              id="partner-nama"
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Studio Cahaya"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="partner-kategori" className="block text-[13px] font-semibold text-[var(--color-ink)]">
              Kategori (opsional)
            </label>
            <input
              id="partner-kategori"
              type="text"
              maxLength={40}
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              placeholder="WO / Fotografer / Venue"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="partner-logo" className="block text-[13px] font-semibold text-[var(--color-ink)]">
              URL Logo *
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="partner-logo"
                type="text"
                required
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://... atau upload file di samping"
                className={INPUT_CLASS}
              />
              <label className="btn-secondary shrink-0 cursor-pointer">
                <span>{uploading ? "Mengunggah..." : "Upload Logo"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="partner-link" className="block text-[13px] font-semibold text-[var(--color-ink)]">
              Link Website / Instagram (opsional)
            </label>
            <input
              id="partner-link"
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://instagram.com/..."
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="partner-urutan" className="block text-[13px] font-semibold text-[var(--color-ink)]">
              Urutan Tampil
            </label>
            <input
              id="partner-urutan"
              type="number"
              min={0}
              max={9999}
              value={urutanTampil}
              onChange={(e) => setUrutanTampil(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <label className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-medium text-[var(--color-ink)]">
          <input
            type="checkbox"
            checked={statusAktif}
            onChange={(e) => setStatusAktif(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-primary)]"
          />
          <span>Aktif tampil di landing page</span>
        </label>

        <div className="flex flex-wrap gap-2 pt-1">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Partner"}
          </button>
          {editingId ? (
            <button type="button" onClick={resetForm} className="btn-secondary">
              Batal
            </button>
          ) : null}
        </div>
      </form>

      <div className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5 shadow-[var(--shadow-xs)]">
        <h2 className="font-[family-name:var(--font-display)] text-[16px] font-semibold text-[var(--color-ink)]">
          Daftar Partner ({initialPartners.length})
        </h2>

        {initialPartners.length === 0 ? (
          <p className="mt-3 text-[14px] text-[var(--color-muted)]">
            Belum ada media partner. Section di halaman utama sedang disembunyikan.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--color-hairline-soft)]">
            {initialPartners.map((partner) => (
              <li
                key={partner.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-hairline-soft)] bg-white">
                    <Image
                      src={partner.logoUrl}
                      alt={partner.nama}
                      fill
                      sizes="64px"
                      unoptimized
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--color-ink)]">
                      {partner.nama}
                    </p>
                    <p className="truncate text-[12px] text-[var(--color-muted)]">
                      {partner.kategori ?? "Partner"} · Urutan {partner.urutanTampil} ·{" "}
                      {partner.statusAktif ? "Aktif" : "Nonaktif"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(partner)}
                    className="btn-secondary min-h-[38px] px-3 py-1.5 text-[13px]"
                  >
                    {partner.statusAktif ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(partner)}
                    className="btn-secondary min-h-[38px] px-3 py-1.5 text-[13px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(partner.id)}
                    className="inline-flex min-h-[38px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-error)]/40 bg-[var(--color-error-surface)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-error)]"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
