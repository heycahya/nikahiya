"use client";

import { useState, type FormEvent } from "react";
import type {
  AmplopDigitalTamu,
  DetailMempelaiAcara,
} from "@/lib/domain/order";

interface OrderSupplementaryFormProps {
  readonly kodeOrder: string;
  readonly trackingToken: string;
  readonly initialDetails?: Partial<DetailMempelaiAcara> | null;
  readonly initialGift?: Partial<AmplopDigitalTamu> | null;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3.5 py-2 text-[15px] text-[var(--color-ink)] focus:border-[var(--color-primary)] focus:outline-none";

const LABEL_CLASS = "block text-[13px] font-semibold text-[var(--color-ink)]";

export function OrderSupplementaryForm({
  kodeOrder,
  trackingToken,
  initialDetails,
  initialGift,
}: OrderSupplementaryFormProps) {
  const firstGift = initialGift?.daftarAkun?.[0];
  const [namaOrangTuaWanita, setNamaOrangTuaWanita] = useState(
    initialDetails?.namaOrangTuaWanita ?? "",
  );
  const [namaOrangTuaPria, setNamaOrangTuaPria] = useState(
    initialDetails?.namaOrangTuaPria ?? "",
  );
  const [anakKeWanita, setAnakKeWanita] = useState(
    initialDetails?.anakKeWanita ?? "",
  );
  const [anakKePria, setAnakKePria] = useState(
    initialDetails?.anakKePria ?? "",
  );
  const [igWanita, setIgWanita] = useState(initialDetails?.igWanita ?? "");
  const [igPria, setIgPria] = useState(initialDetails?.igPria ?? "");
  const [detailAkad, setDetailAkad] = useState(
    initialDetails?.detailAkad ?? "",
  );
  const [mapsAkadUrl, setMapsAkadUrl] = useState(
    initialDetails?.mapsAkadUrl ?? "",
  );
  const [detailResepsi, setDetailResepsi] = useState(
    initialDetails?.detailResepsi ?? "",
  );
  const [mapsResepsiUrl, setMapsResepsiUrl] = useState(
    initialDetails?.mapsResepsiUrl ?? "",
  );
  const [linkFoto, setLinkFoto] = useState(initialDetails?.linkFoto ?? "");
  const [linkMusik, setLinkMusik] = useState(initialDetails?.linkMusik ?? "");

  const [penyedia, setPenyedia] = useState(firstGift?.penyedia ?? "");
  const [nomorTujuan, setNomorTujuan] = useState(firstGift?.nomorTujuan ?? "");
  const [atasNama, setAtasNama] = useState(firstGift?.atasNama ?? "");
  const [alamatKadoFisik, setAlamatKadoFisik] = useState(
    initialGift?.alamatKadoFisik ?? "",
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const hasGiftAccount =
        penyedia.trim().length > 0 &&
        nomorTujuan.trim().length > 0 &&
        atasNama.trim().length > 0;

      const response = await fetch(
        `/api/orders/${encodeURIComponent(kodeOrder)}/details?token=${encodeURIComponent(trackingToken)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            detailMempelaiAcara: {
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
            },
            amplopDigitalTamu: {
              daftarAkun: hasGiftAccount
                ? [
                    {
                      penyedia: penyedia.trim(),
                      nomorTujuan: nomorTujuan.trim(),
                      atasNama: atasNama.trim(),
                    },
                  ]
                : [],
              alamatKadoFisik,
            },
          }),
        },
      );
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { message: string };
      };
      if (!response.ok || !json.ok) {
        setFeedback({
          type: "err",
          text: json.error ?? "Gagal menyimpan data lanjutan.",
        });
        return;
      }
      setFeedback({
        type: "ok",
        text: json.data?.message ?? "Data lanjutan tersimpan.",
      });
    } catch {
      setFeedback({ type: "err", text: "Gangguan koneksi. Coba lagi." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)] p-5 sm:p-6">
      <h2 className="font-[family-name:var(--font-display)] text-[18px] font-semibold text-[var(--color-ink)]">
        Lengkapi Data Undangan
      </h2>
      <p className="mt-1 text-[13px] leading-[1.6] text-[var(--color-muted)]">
        Pembayaranmu sudah terverifikasi. Lengkapi detail mempelai, acara, foto,
        musik, dan fitur opsional amplop digital untuk tamu undangan di bawah ini.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="sup-ot-wanita" className={LABEL_CLASS}>
              Orang Tua Mempelai Wanita
            </label>
            <input
              id="sup-ot-wanita"
              type="text"
              value={namaOrangTuaWanita}
              onChange={(e) => setNamaOrangTuaWanita(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-ot-pria" className={LABEL_CLASS}>
              Orang Tua Mempelai Pria
            </label>
            <input
              id="sup-ot-pria"
              type="text"
              value={namaOrangTuaPria}
              onChange={(e) => setNamaOrangTuaPria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-anak-wanita" className={LABEL_CLASS}>
              Anak Ke-berapa (Wanita)
            </label>
            <input
              id="sup-anak-wanita"
              type="text"
              value={anakKeWanita}
              onChange={(e) => setAnakKeWanita(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-anak-pria" className={LABEL_CLASS}>
              Anak Ke-berapa (Pria)
            </label>
            <input
              id="sup-anak-pria"
              type="text"
              value={anakKePria}
              onChange={(e) => setAnakKePria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-ig-wanita" className={LABEL_CLASS}>
              Instagram Wanita
            </label>
            <input
              id="sup-ig-wanita"
              type="text"
              value={igWanita}
              onChange={(e) => setIgWanita(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-ig-pria" className={LABEL_CLASS}>
              Instagram Pria
            </label>
            <input
              id="sup-ig-pria"
              type="text"
              value={igPria}
              onChange={(e) => setIgPria(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="sup-akad" className={LABEL_CLASS}>
              Detail Akad Nikah / Pemberkatan
            </label>
            <textarea
              id="sup-akad"
              rows={2}
              value={detailAkad}
              onChange={(e) => setDetailAkad(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="sup-maps-akad" className={LABEL_CLASS}>
              Link Google Maps Akad
            </label>
            <input
              id="sup-maps-akad"
              type="url"
              value={mapsAkadUrl}
              onChange={(e) => setMapsAkadUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="sup-resepsi" className={LABEL_CLASS}>
              Detail Resepsi
            </label>
            <textarea
              id="sup-resepsi"
              rows={2}
              value={detailResepsi}
              onChange={(e) => setDetailResepsi(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="sup-maps-resepsi" className={LABEL_CLASS}>
              Link Google Maps Resepsi
            </label>
            <input
              id="sup-maps-resepsi"
              type="url"
              value={mapsResepsiUrl}
              onChange={(e) => setMapsResepsiUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-foto" className={LABEL_CLASS}>
              Link Foto (Google Drive)
            </label>
            <input
              id="sup-foto"
              type="url"
              value={linkFoto}
              onChange={(e) => setLinkFoto(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sup-musik" className={LABEL_CLASS}>
              Link Musik
            </label>
            <input
              id="sup-musik"
              type="url"
              value={linkMusik}
              onChange={(e) => setLinkMusik(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--color-accent-clay)]/70 bg-[var(--color-surface-peach)]/55 p-4">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-[14px] font-semibold text-[var(--color-ink)]">
              Amplop Digital untuk Tamu Undangan (Opsional)
            </h3>
            <p className="mt-1 text-[12px] leading-[1.5] text-[var(--color-body)]">
              Hanya ditampilkan di dalam undangan pernikahan untuk tamu Anda,
              <strong> bukan untuk pembayaran ke Nikahiya.id</strong>.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              aria-label="Bank atau E-Wallet tamu"
              type="text"
              placeholder="Nama Bank / E-Wallet"
              value={penyedia}
              onChange={(e) => setPenyedia(e.target.value)}
              className={INPUT_CLASS}
            />
            <input
              aria-label="Nomor tujuan amplop tamu"
              type="text"
              placeholder="Nomor tujuan"
              value={nomorTujuan}
              onChange={(e) => setNomorTujuan(e.target.value)}
              className={INPUT_CLASS}
            />
            <input
              aria-label="Atas nama penerima amplop tamu"
              type="text"
              placeholder="Atas nama"
              value={atasNama}
              onChange={(e) => setAtasNama(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <textarea
            aria-label="Alamat kirim kado fisik untuk tamu"
            rows={2}
            placeholder="Alamat kirim kado fisik (opsional)"
            value={alamatKadoFisik}
            onChange={(e) => setAlamatKadoFisik(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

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

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Menyimpan..." : "Simpan Data Lanjutan"}
        </button>
      </form>
    </section>
  );
}
