"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  trackBeginCheckout,
  trackOrderCreated,
} from "@/lib/analytics/events";
import { formatRupiah } from "@/lib/domain/pricing";
import type { ActivePublicCampaign } from "@/lib/services/landing";
import type { CatalogTemplateItem } from "@/lib/services/templates";

interface CheckoutDataFormProps {
  readonly template: CatalogTemplateItem;
  readonly hargaNormal: number;
  readonly autoCampaign: ActivePublicCampaign | null;
}

interface AppliedPromoState {
  readonly kode: string;
  readonly namaCampaign: string;
  readonly potonganPromo: number;
  readonly totalBayar: number;
  readonly message: string;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] placeholder:text-[var(--color-muted-soft)] focus:border-[var(--color-primary)] focus:outline-none";

const LABEL_CLASS =
  "block text-[14px] font-semibold text-[var(--color-ink)]";

export function CheckoutDataForm({
  template,
  hargaNormal,
  autoCampaign,
}: CheckoutDataFormProps) {
  const router = useRouter();
  const [namaPemesan, setNamaPemesan] = useState("");
  const [nomorWhatsApp, setNomorWhatsApp] = useState("");
  const [email, setEmail] = useState("");
  const [namaMempelaiWanita, setNamaMempelaiWanita] = useState("");
  const [namaPanggilanWanita, setNamaPanggilanWanita] = useState("");
  const [namaMempelaiPria, setNamaMempelaiPria] = useState("");
  const [namaPanggilanPria, setNamaPanggilanPria] = useState("");
  const [tanggalAcara, setTanggalAcara] = useState("");
  const [jamAcara, setJamAcara] = useState("");
  const [namaLokasi, setNamaLokasi] = useState("");
  const [kotaAcara, setKotaAcara] = useState("");
  const [kodePromoInput, setKodePromoInput] = useState("");
  const [catatan, setCatatan] = useState("");

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [namaOrangTuaWanita, setNamaOrangTuaWanita] = useState("");
  const [anakKeWanita, setAnakKeWanita] = useState("");
  const [igWanita, setIgWanita] = useState("");
  const [namaOrangTuaPria, setNamaOrangTuaPria] = useState("");
  const [anakKePria, setAnakKePria] = useState("");
  const [igPria, setIgPria] = useState("");
  const [detailAkad, setDetailAkad] = useState("");
  const [mapsAkadUrl, setMapsAkadUrl] = useState("");
  const [detailResepsi, setDetailResepsi] = useState("");
  const [mapsResepsiUrl, setMapsResepsiUrl] = useState("");
  const [linkFoto, setLinkFoto] = useState("");
  const [linkMusik, setLinkMusik] = useState("");

  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoState | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const trackedCheckoutRef = useRef(false);

  const activeDiscount = appliedPromo
    ? appliedPromo.potonganPromo
    : autoCampaign
      ? autoCampaign.potonganPromo
      : 0;
  const displayedTotal = appliedPromo
    ? appliedPromo.totalBayar
    : autoCampaign
      ? autoCampaign.hargaSetelahDiskon
      : hargaNormal;

  useEffect(() => {
    if (trackedCheckoutRef.current) return;
    trackedCheckoutRef.current = true;
    trackBeginCheckout({ templateSlug: template.slug, value: displayedTotal });
  }, [displayedTotal, template.slug]);

  const handleApplyPromo = async () => {
    setPromoError(null);
    setAppliedPromo(null);
    setPromoLoading(true);
    try {
      const response = await fetch("/api/checkout/validate-promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kodePromo: kodePromoInput }),
      });
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          valid: boolean;
          message: string;
          kode: string | null;
          namaCampaign: string | null;
          potonganPromo: number;
          totalBayar: number;
        };
      };
      if (!response.ok || !json.ok || !json.data) {
        setPromoError(
          json.error ??
            "Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya.",
        );
        return;
      }
      if (!json.data.valid || !json.data.kode) {
        setPromoError(json.data.message);
        return;
      }
      setAppliedPromo({
        kode: json.data.kode,
        namaCampaign: json.data.namaCampaign ?? "Promo",
        potonganPromo: json.data.potonganPromo,
        totalBayar: json.data.totalBayar,
        message: json.data.message,
      });
    } catch {
      setPromoError("Gagal memvalidasi kode promo. Coba lagi.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const hasAnyDetail = [
        namaOrangTuaWanita,
        anakKeWanita,
        igWanita,
        namaOrangTuaPria,
        anakKePria,
        igPria,
        detailAkad,
        mapsAkadUrl,
        detailResepsi,
        mapsResepsiUrl,
        linkFoto,
        linkMusik,
      ].some((v) => v.trim().length > 0);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaPemesan,
          nomorWhatsApp,
          email,
          namaMempelaiWanita,
          namaPanggilanWanita,
          namaMempelaiPria,
          namaPanggilanPria,
          tanggalAcara,
          jamAcara,
          namaLokasi,
          kotaAcara,
          templateSlug: template.slug,
          kodePromo: appliedPromo?.kode ?? (kodePromoInput.trim() || undefined),
          catatan,
          detailMempelaiAcara: hasAnyDetail
            ? {
                namaOrangTuaWanita,
                anakKeWanita,
                igWanita,
                namaOrangTuaPria,
                anakKePria,
                igPria,
                detailAkad,
                mapsAkadUrl,
                detailResepsi,
                mapsResepsiUrl,
                linkFoto,
                linkMusik,
              }
            : undefined,
        }),
      });
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          nextUrl: string;
          kodeOrder?: string;
          totalBayar?: number;
        };
      };
      if (!response.ok || !json.ok || !json.data) {
        setSubmitError(
          json.error ?? "Gagal membuat order. Periksa kembali datamu.",
        );
        return;
      }
      if (json.data.kodeOrder && typeof json.data.totalBayar === "number") {
        trackOrderCreated({
          kodeOrder: json.data.kodeOrder,
          templateSlug: template.slug,
          totalBayar: json.data.totalBayar,
        });
      }
      router.push(json.data.nextUrl);
    } catch {
      setSubmitError("Terjadi gangguan koneksi. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8"
    >
      <div className="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6 lg:col-span-7">
        <div className="space-y-1.5">
          <label htmlFor="namaPemesan" className={LABEL_CLASS}>
            Nama Pemesan
          </label>
          <input
            id="namaPemesan"
            name="namaPemesan"
            type="text"
            required
            autoComplete="name"
            value={namaPemesan}
            onChange={(e) => setNamaPemesan(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="nomorWhatsApp" className={LABEL_CLASS}>
              Nomor WhatsApp
            </label>
            <input
              id="nomorWhatsApp"
              name="nomorWhatsApp"
              type="tel"
              inputMode="tel"
              required
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              value={nomorWhatsApp}
              onChange={(e) => setNomorWhatsApp(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className={LABEL_CLASS}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-hairline)] pt-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="namaMempelaiWanita" className={LABEL_CLASS}>
              Nama Lengkap Mempelai Wanita
            </label>
            <input
              id="namaMempelaiWanita"
              name="namaMempelaiWanita"
              type="text"
              required
              value={namaMempelaiWanita}
              onChange={(e) => setNamaMempelaiWanita(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="namaPanggilanWanita" className={LABEL_CLASS}>
              Nama Panggilan Wanita
            </label>
            <input
              id="namaPanggilanWanita"
              name="namaPanggilanWanita"
              type="text"
              required
              value={namaPanggilanWanita}
              onChange={(e) => setNamaPanggilanWanita(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="namaMempelaiPria" className={LABEL_CLASS}>
              Nama Lengkap Mempelai Pria
            </label>
            <input
              id="namaMempelaiPria"
              name="namaMempelaiPria"
              type="text"
              required
              value={namaMempelaiPria}
              onChange={(e) => setNamaMempelaiPria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="namaPanggilanPria" className={LABEL_CLASS}>
              Nama Panggilan Pria
            </label>
            <input
              id="namaPanggilanPria"
              name="namaPanggilanPria"
              type="text"
              required
              value={namaPanggilanPria}
              onChange={(e) => setNamaPanggilanPria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-hairline)] pt-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="tanggalAcara" className={LABEL_CLASS}>
              Tanggal Acara
            </label>
            <input
              id="tanggalAcara"
              name="tanggalAcara"
              type="date"
              required
              value={tanggalAcara}
              onChange={(e) => setTanggalAcara(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="jamAcara" className={LABEL_CLASS}>
              Jam Acara
            </label>
            <input
              id="jamAcara"
              name="jamAcara"
              type="text"
              required
              placeholder="Contoh: 08.00 - Selesai WIB"
              value={jamAcara}
              onChange={(e) => setJamAcara(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="namaLokasi" className={LABEL_CLASS}>
              Nama Lokasi
            </label>
            <input
              id="namaLokasi"
              name="namaLokasi"
              type="text"
              required
              placeholder="Nama gedung / rumah / masjid"
              value={namaLokasi}
              onChange={(e) => setNamaLokasi(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="kotaAcara" className={LABEL_CLASS}>
              Kota
            </label>
            <input
              id="kotaAcara"
              name="kotaAcara"
              type="text"
              required
              placeholder="Contoh: Bandung"
              value={kotaAcara}
              onChange={(e) => setKotaAcara(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-canvas)]">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls="checkout-extra-details"
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--color-surface-peach)]/50"
          >
            <div>
              <p className="font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)]">
                Data Mempelai dan Acara (Opsional)
              </p>
              <p className="text-[12px] text-[var(--color-muted)]">
                Boleh diisi sekarang, atau dilengkapi nanti setelah pembayaran terverifikasi.
              </p>
            </div>
            <MaterialIcon
              name="expand_more"
              className={`shrink-0 text-[22px] text-[var(--color-primary)] transition-transform duration-200 ${
                detailsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {detailsOpen ? (
            <div
              id="checkout-extra-details"
              className="grid grid-cols-1 gap-4 border-t border-[var(--color-hairline-soft)] p-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <label htmlFor="namaOrangTuaWanita" className={LABEL_CLASS}>
                  Nama Orang Tua Wanita
                </label>
                <input
                  id="namaOrangTuaWanita"
                  type="text"
                  placeholder="Bpk. ... & Ibu ..."
                  value={namaOrangTuaWanita}
                  onChange={(e) => setNamaOrangTuaWanita(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="namaOrangTuaPria" className={LABEL_CLASS}>
                  Nama Orang Tua Pria
                </label>
                <input
                  id="namaOrangTuaPria"
                  type="text"
                  placeholder="Bpk. ... & Ibu ..."
                  value={namaOrangTuaPria}
                  onChange={(e) => setNamaOrangTuaPria(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="anakKeWanita" className={LABEL_CLASS}>
                  Anak Ke-berapa (Wanita)
                </label>
                <input
                  id="anakKeWanita"
                  type="text"
                  placeholder="Contoh: Putri pertama"
                  value={anakKeWanita}
                  onChange={(e) => setAnakKeWanita(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="anakKePria" className={LABEL_CLASS}>
                  Anak Ke-berapa (Pria)
                </label>
                <input
                  id="anakKePria"
                  type="text"
                  placeholder="Contoh: Putra kedua"
                  value={anakKePria}
                  onChange={(e) => setAnakKePria(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="igWanita" className={LABEL_CLASS}>
                  Instagram Mempelai Wanita
                </label>
                <input
                  id="igWanita"
                  type="text"
                  placeholder="@username"
                  value={igWanita}
                  onChange={(e) => setIgWanita(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="igPria" className={LABEL_CLASS}>
                  Instagram Mempelai Pria
                </label>
                <input
                  id="igPria"
                  type="text"
                  placeholder="@username"
                  value={igPria}
                  onChange={(e) => setIgPria(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="detailAkad" className={LABEL_CLASS}>
                  Detail Akad Nikah / Pemberkatan
                </label>
                <textarea
                  id="detailAkad"
                  rows={2}
                  placeholder="Tanggal, jam, alamat lengkap"
                  value={detailAkad}
                  onChange={(e) => setDetailAkad(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="mapsAkadUrl" className={LABEL_CLASS}>
                  Link Google Maps Akad
                </label>
                <input
                  id="mapsAkadUrl"
                  type="url"
                  placeholder="https://maps.app.goo.gl/..."
                  value={mapsAkadUrl}
                  onChange={(e) => setMapsAkadUrl(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="detailResepsi" className={LABEL_CLASS}>
                  Detail Resepsi
                </label>
                <textarea
                  id="detailResepsi"
                  rows={2}
                  placeholder="Tanggal, jam, alamat lengkap"
                  value={detailResepsi}
                  onChange={(e) => setDetailResepsi(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="mapsResepsiUrl" className={LABEL_CLASS}>
                  Link Google Maps Resepsi
                </label>
                <input
                  id="mapsResepsiUrl"
                  type="url"
                  placeholder="https://maps.app.goo.gl/..."
                  value={mapsResepsiUrl}
                  onChange={(e) => setMapsResepsiUrl(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="linkFoto" className={LABEL_CLASS}>
                  Link Foto (Google Drive)
                </label>
                <input
                  id="linkFoto"
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={linkFoto}
                  onChange={(e) => setLinkFoto(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="linkMusik" className={LABEL_CLASS}>
                  Link Musik / Request Lagu
                </label>
                <input
                  id="linkMusik"
                  type="url"
                  placeholder="https://..."
                  value={linkMusik}
                  onChange={(e) => setLinkMusik(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="kodePromo" className={LABEL_CLASS}>
            Kode Promo (hanya berlaku kalau ada campaign / kode promo yang aktif
            di dashboard)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="kodePromo"
              name="kodePromo"
              type="text"
              maxLength={40}
              value={kodePromoInput}
              onChange={(e) => {
                setKodePromoInput(e.target.value);
                if (appliedPromo) setAppliedPromo(null);
                if (promoError) setPromoError(null);
              }}
              className={`${INPUT_CLASS} font-[family-name:var(--font-mono)] uppercase`}
            />
            <button
              type="button"
              onClick={handleApplyPromo}
              disabled={promoLoading || kodePromoInput.trim().length === 0}
              className="btn-secondary shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {promoLoading ? "Mengecek..." : "Pakai Kode"}
            </button>
          </div>
          {appliedPromo ? (
            <p className="rounded-[var(--radius-sm)] bg-[var(--color-success-surface)] px-3 py-2 text-[13px] font-medium text-[var(--color-success)]">
              {appliedPromo.message}
            </p>
          ) : null}
          {promoError ? (
            <p className="rounded-[var(--radius-sm)] bg-[var(--color-error-surface)] px-3 py-2 text-[13px] font-medium text-[var(--color-error)]">
              {promoError}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="catatan" className={LABEL_CLASS}>
            Catatan (opsional)
          </label>
          <textarea
            id="catatan"
            name="catatan"
            rows={3}
            maxLength={1000}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            className="w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-[16px] text-[var(--color-ink)] placeholder:text-[var(--color-muted-soft)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      </div>

      <aside className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-card)] p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
        <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
          Ringkasan Order
        </h2>

        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-3">
          <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-hairline-soft)] bg-[var(--color-surface-card)]">
            <Image
              src={template.gambarPreview}
              alt={`Tema ${template.nama}`}
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[var(--color-muted)]">
              Tema
            </p>
            <p className="truncate font-[family-name:var(--font-display)] text-[16px] font-semibold text-[var(--color-ink)]">
              {template.nama}
            </p>
          </div>
        </div>

        <dl className="space-y-2.5 border-t border-[var(--color-hairline)] pt-4 text-[14px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--color-muted)]">Harga</dt>
            <dd className="tabular-nums font-medium text-[var(--color-ink)]">
              {formatRupiah(hargaNormal)}
            </dd>
          </div>
          {activeDiscount > 0 ? (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--color-muted)]">Potongan Promo</dt>
              <dd className="tabular-nums font-medium text-[var(--color-success)]">
                -{formatRupiah(activeDiscount)}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 border-t border-[var(--color-hairline)] pt-3">
            <dt className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-[var(--color-ink)]">
              Total Bayar
            </dt>
            <dd className="tabular-nums font-[family-name:var(--font-display)] text-[22px] font-bold text-[var(--color-primary)]">
              {formatRupiah(displayedTotal)}
            </dd>
          </div>
        </dl>

        {submitError ? (
          <p
            role="alert"
            className="rounded-[var(--radius-md)] bg-[var(--color-error-surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--color-error)]"
          >
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:cursor-not-allowed disabled:bg-[var(--color-primary-disabled)] disabled:text-[var(--color-muted)]"
        >
          {submitting ? "Membuat Order..." : "Buat Order"}
        </button>

        <p className="text-[13px] leading-[1.55] text-[var(--color-muted)]">
          Bayar lunas via QRIS dalam 1x24 jam setelah order dibuat. Lewat dari
          itu order otomatis batal. Pengerjaan mulai setelah pembayaran
          terverifikasi dan data lengkap diterima.
        </p>
      </aside>
    </form>
  );
}
