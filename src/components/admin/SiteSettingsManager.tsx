"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AdminSiteSettingsData } from "@/lib/services/admin-dashboard";

interface SiteSettingsManagerProps {
  readonly initial: AdminSiteSettingsData;
  readonly adminEmail: string;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] px-3 py-2 text-[16px] text-[var(--color-ink)]";

export function SiteSettingsManager({
  initial,
  adminEmail,
}: SiteSettingsManagerProps) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwFeedback, setPwFeedback] = useState<string | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const handleQrisUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append("bucket", "site-assets");
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: { publicUrl: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setFeedback(json.error ?? "Gagal mengunggah QRIS.");
        return;
      }
      setForm((prev) => ({ ...prev, qrisImageUrl: json.data!.publicUrl }));
      setFeedback("File QRIS baru diunggah. Klik Simpan Pengaturan untuk menerapkan.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Gagal menyimpan pengaturan.");
        return;
      }
      setFeedback("Pengaturan site berhasil disimpan.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwFeedback(null);
    if (newPassword.length < 8) {
      setPwFeedback("Kata sandi minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwFeedback("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setPwBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPwFeedback(error.message);
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setPwFeedback("Kata sandi berhasil diperbarui.");
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-[24px] font-bold text-[var(--color-ink)]">
          Pengaturan
        </h1>
        <p className="text-[14px] text-[var(--color-muted)]">
          Akun admin, nomor WhatsApp order, file QRIS, dan kontak footer.
        </p>
      </div>

      {feedback ? (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] px-4 py-3 text-[14px] font-medium text-[var(--color-ink)]">
          {feedback}
        </p>
      ) : null}

      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="nomorWaOrder"
            className="text-[14px] font-semibold text-[var(--color-ink)]"
          >
            Nomor WhatsApp Konsultasi / Order
          </label>
          <input
            id="nomorWaOrder"
            required
            value={form.nomorWhatsAppOrder}
            onChange={(e) =>
              setForm({ ...form, nomorWhatsAppOrder: e.target.value })
            }
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2">
          <p className="text-[14px] font-semibold text-[var(--color-ink)]">
            File QRIS Resmi
          </p>
          <div className="max-w-[260px] rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.qrisImageUrl}
              alt="Preview QRIS aktif"
              className="max-h-60 w-full object-contain"
            />
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleQrisUpload}
            className={INPUT_CLASS}
          />
          <input
            type="text"
            aria-label="URL File QRIS"
            value={form.qrisImageUrl}
            onChange={(e) => setForm({ ...form, qrisImageUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="petunjukBayar"
            className="text-[14px] font-semibold text-[var(--color-ink)]"
          >
            Petunjuk Pembayaran
          </label>
          <textarea
            id="petunjukBayar"
            rows={2}
            value={form.petunjukPembayaran}
            onChange={(e) =>
              setForm({ ...form, petunjukPembayaran: e.target.value })
            }
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-hairline)] pt-4 sm:grid-cols-2">
          <h2 className="font-[family-name:var(--font-display)] text-[17px] font-semibold text-[var(--color-ink)] sm:col-span-2">
            Kontak Footer
          </h2>
          <input
            aria-label="WhatsApp Footer"
            value={form.kontakFooter.whatsapp}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: { ...form.kontakFooter, whatsapp: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
          <input
            type="email"
            aria-label="Gmail Footer"
            value={form.kontakFooter.gmail}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: { ...form.kontakFooter, gmail: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
          <input
            aria-label="Instagram Footer"
            value={form.kontakFooter.instagram}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: { ...form.kontakFooter, instagram: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
          <input
            aria-label="Threads Footer"
            value={form.kontakFooter.threads}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: { ...form.kontakFooter, threads: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
          <input
            aria-label="Label Facebook Footer"
            value={form.kontakFooter.facebook.label}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: {
                  ...form.kontakFooter,
                  facebook: {
                    ...form.kontakFooter.facebook,
                    label: e.target.value,
                  },
                },
              })
            }
            className={INPUT_CLASS}
          />
          <input
            type="url"
            aria-label="URL Facebook Footer"
            value={form.kontakFooter.facebook.url}
            onChange={(e) =>
              setForm({
                ...form,
                kontakFooter: {
                  ...form.kontakFooter,
                  facebook: {
                    ...form.kontakFooter.facebook,
                    url: e.target.value,
                  },
                },
              })
            }
            className={INPUT_CLASS}
          />
        </div>

        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5"
      >
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          Ganti Kata Sandi Admin
        </h2>
        <p className="font-[family-name:var(--font-mono)] text-[13px] text-[var(--color-muted)]">
          {adminEmail}
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            minLength={8}
            placeholder="Kata sandi baru (min. 8 karakter)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={INPUT_CLASS}
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Konfirmasi kata sandi baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        {pwFeedback ? (
          <p className="text-[13px] font-medium text-[var(--color-ink)]">
            {pwFeedback}
          </p>
        ) : null}
        <button type="submit" disabled={pwBusy} className="btn-secondary">
          {pwBusy ? "Memperbarui..." : "Ganti Kata Sandi"}
        </button>
      </form>
    </div>
  );
}
