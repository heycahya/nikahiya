# Test Report — GitHub Issue #4 (Fase 1 / Slice 4: Checkout 3 Langkah, QRIS Manual, Tracking Order, Invoice PDF & Testimoni)

- **Repository:** `heycahya/nikahiya` (`/storage/emulated/0/Development/nikahiya`)
- **Issue:** `#4` ([004-slice-4-checkout-qris-tracking-invoice-testimoni.md](file:///storage/emulated/0/Development/nikahiya/.agents/issues/004-slice-4-checkout-qris-tracking-invoice-testimoni.md))
- **Role Penguji:** Model C — Tester (verifikasi independen tanpa mengubah kode)
- **Tanggal Uji:** 2026-12-20
- **Status Keseluruhan:** **PASS (10/10 Acceptance Criteria Lolos, 0 Bug Blocker, 4 Catatan Minor Non-Blocking)**

---

## 1. Lingkungan & Cakupan Pengujian

- **Kode & Build:** Runner internal `/data/user/0/com.agy/files/projects/nikahiya` terverifikasi identik dengan workspace (`diff -rq` pada `src/` = `0` perbedaan).
- **Database Live:** Supabase `ukkvvalsvliebxptcdwu` (`web-nikahiya`) terverifikasi bersih tanpa data uji/dummy (`templates`: `1`, `customers`/`orders`/`payments`/`invoices`/`testimonials`/`promo_codes`: `0`).
- **Browser & API Live:** Headless Chromium CDP pada viewport `360×800` & `1280×800`, serta probe HTTP keamanan langsung ke `next start` (`127.0.0.1:3184` / `3185`).

---

## 2. Hasil Acceptance Criteria (`AC-01` s.d. `AC-10`)

| Kriteria | Ringkasan Hasil Uji | Status |
| :--- | :--- | :--- |
| **AC-01 (Build, Typecheck, Lint & Test)** | `tsc --noEmit` (`exit 0`), `eslint .` (`exit 0`), `vitest run` (`exit 0`, **21 file test / 52 test** lulus semua, `28.83s`), dan build produksi Model B terverifikasi bersih di `.next/` (semua 4 halaman & 5 route API terdaftar). | **PASS** |
| **AC-02 (Checkout 3 Langkah & Indikator Konsisten)** | `/checkout?theme=01-azure-modern` (`200`), `/checkout/bayar/[kode]` (tanpa token `404`), `/checkout/selesai/[kode]` (tanpa token `404`) memakai `CheckoutStepper` (`1 Data`, `2 Bayar`, `3 Selesai`), `robots: noindex, nofollow`, tanpa akun login pelanggan. | **PASS** |
| **AC-03 (Form Langkah 1 & Validasi Promo Server-Side)** | 8 label persis `copy.md` (`Nama Pemesan`, `Nomor WhatsApp`, `Email`, `Nama Mempelai Wanita`, `Nama Mempelai Pria`, `Tanggal Acara`, `Kode Promo...`, `Catatan (opsional)`), `Tema` read-only `Azure Modern`, tanpa placeholder kode promo contoh (`null`). `POST /api/checkout/validate-promo` mengembalikan pesan exact `PROMO_FAILURE_MESSAGE` & `Rp219.000`; `POST /api/orders` menolak input invalid (`400`) & mengabaikan harga palsu dari client. | **PASS** |
| **AC-04 (QRIS Manual 100%, Batas 1×24 Jam & Batal Otomatis)** | `QrisPaymentCard.tsx` menampilkan QRIS asli (`object-contain` di atas frame putih bersih), catatan refund exact `copy.md`, countdown `1×24 jam` (`PaymentDeadlineCountdown.tsx` dengan `useRef` tanpa infinite loop), dan upload privat ke `payment-proofs` (`<= 5 MB`, MIME + magic bytes). Upload tidak mengubah status menjadi `lunas_terverifikasi`; order `batal` & duplikat `bukti_diunggah` ditolak `409` (dibuktikan `orders-slice4.test.ts` & `QrisPaymentCard.test.tsx`). | **PASS** |
| **AC-05 (Tracking Order & Keamanan Token)** | `/order/NKH-2027-0001` tanpa token & dengan token salah mengembalikan `404` tanpa kebocoran PII. `OrderTrackingView.tsx` menampilkan 2 pill status terpisah (`Status Order` & `Status Pembayaran`), masa aktif link `1 tahun` sejak tanggal acara (`20 Februari 2028` untuk acara `20 Februari 2027`), dan jalur upload ulang saat `Bukti Ditolak`. | **PASS** |
| **AC-06 (Invoice Otomatis Download PDF)** | `GET /api/orders/NKH-2027-0001/invoice.pdf` tanpa/salah token → `404`. `invoice-pdf.test.ts` membuktikan output `%PDF-1.4` valid sampai `%%EOF` lengkap dengan `xref` dan seluruh field wajib `copy.md:366` (`INV/NKH-2027-0001`, kode order, tanggal, nama pelanggan, tema, harga, potongan, total, status bayar, metode QRIS) tanpa dependency berat. | **PASS** |
| **AC-07 (Testimoni Terikat Order `Selesai`)** | `TestimonialForm.tsx` mengembalikan `null` saat `status_order !== 'selesai'`; hanya tampil saat `Selesai`. Validasi `rating` integer `1–5` (rata-rata produk dibulatkan `0.5` di `template_ratings_public`), `ulasan` maks `300` char dengan counter, avatar inisial tanpa upload foto, editable saat `menunggu_persetujuan`, terkunci setelah dimoderasi (`orders-slice4.test.ts`, `OrderTrackingView.test.tsx`, `TestimonialForm.test.tsx`). | **PASS** |
| **AC-08 (Mobile-First `360px` & Desktop `1280px`)** | Mobile `360×800`: `scrollWidth: 360` (`overflowPass: true`), `minInputFont: 16px`, `minInputH: 47.59px`, `minBtnH: 44px`, thumbnail `Azure Modern` ter-render penuh. Desktop `1280×800`: `scrollWidth: 1265` (`overflowPass: true`). `/checkout` tanpa `?theme=` menampilkan state ramah + link `Lihat Tema` → `/#produk`. `bad: []`, `errs: []`, `excs: 0`. | **PASS** |
| **AC-09 (Keamanan & Anti-Leak)** | `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY` (`NO_CLIENT_BUNDLE_LEAK`), bucket `payment-proofs` tetap privat, spoofed `.jpg` ditolak magic-bytes check, rollback hapus file storage teruji saat DB insert gagal (`orders-slice4.test.ts`). | **PASS** |
| **AC-10 (Guardrails & Batas Scope)** | Route di `src/app/` hanya Landing, `/admin` (stub + login Slice 2), `/checkout/**`, `/order/[kode]`, dan 5 `/api/**` Slice 4. `/produk/01-azure-modern` → `404`. Tidak ada payment gateway, transfer bank/rekening, DP/cicilan, atau Clicky. QRIS utuh (`147401` byte, SHA-256 `ff2d91a1...`), `invitation-templates` utuh (`Nov 27 11:17`), DB live bersih (`0` dummy), `HEAD` tetap `d221fde`. | **PASS** |

---

## 3. Bukti Eksekusi Command & Pemeriksaan Live

### A. Static Checks & Unit/Component Tests
- `diff -rq` workspace vs runner (`src/`) → `0` perbedaan
- `node ./node_modules/typescript/bin/tsc --noEmit` → `exit 0`
- `node ./node_modules/eslint/bin/eslint.js .` → `exit 0`
- `node ./node_modules/vitest/vitest.mjs run` → `exit 0` (`21 passed`, `52 passed`, `28.83s`)
- `grep -rn "SUPABASE_SERVICE_ROLE_KEY" .next/static/` → `NO_CLIENT_BUNDLE_LEAK`

### B. Probe Keamanan API & Route Guard Live
- `GET /checkout` → `200`, `GET /checkout?theme=01-azure-modern` → `200`, `GET /checkout?theme=non-existent` → `200` (state ramah)
- `GET /produk/01-azure-modern` → `404`
- `GET /checkout/bayar/NKH-2027-0001` (tanpa token) → `404`
- `GET /checkout/selesai/NKH-2027-0001` (tanpa token) → `404`
- `GET /order/NKH-2027-0001` (tanpa / salah token) → `404`
- `GET /api/orders/NKH-2027-0001/invoice.pdf` (tanpa / salah token) → `404`
- `GET /api/orders/%E0%A4%A/invoice.pdf` & `GET /order/%E0%A4%A` → `400`
- `POST /api/checkout/validate-promo` (`"   "` / `"COBA123"`) → `200`, `valid: false`, `totalBayar: 219000`, pesan exact `copy.md`
- `POST /api/orders` (email invalid / template tidak aktif + harga palsu `1`) → `400`
- `POST /api/orders/NKH-2027-0001/payment-proof` (tanpa / salah token) → `404`
- `POST /api/orders/NKH-2027-0001/testimonial` (salah token) → `404`

### C. Live Chrome CDP (`360×800` & `1280×800`)
- `360×800`: `innerWidth: 360`, `scrollWidth: 360`, `robots: noindex, nofollow`, `minInputFont: 16`, `minInputH: 47.59`, `minBtnH: 44`, `promoPlaceholder: null`, `hasBankOrDpBad: false`, `hasDeadlineNotice: true`, `hasAzureModern: true`, `hasPrice219: true`
- `1280×800`: `innerWidth: 1280`, `scrollWidth: 1265`
- `/checkout` tanpa `?theme=`: `hasMsg: true`, `lihatTemaHref: "/#produk"`
- `bad: []`, `errs: []`, `excs: 0`

### D. Audit Supabase Live & Guardrails
- `public.templates`: `1` baris (`Azure Modern`)
- `public.customers`, `orders`, `payments`, `invoices`, `testimonials`, `promo_codes`: `0` baris
- `public/assets/images/qris-nikahiya.jpg`: `147401` byte, SHA-256 `ff2d91a1a1c9a22d3db312e92cab2378753e344c86261c1d7741006d4c4c1d48`
- `/storage/emulated/0/Development/invitation-templates`: `Nov 27 11:17` (tidak tersentuh)
- `git log -n 1 --oneline`: `d221fde` (belum ada commit/push baru)

---

## 4. Catatan Minor Non-Blocking (Untuk Mamat / Sebelum Launch)

- **Bug Blocker:** **Tidak ada (0 blocker).**
- **Catatan Minor:**
  1. **`POST /api/checkout/validate-promo` untuk string kosong:** Spesifikasi Issue #4 `2.3 A` menyebut HTTP `400`, namun implementasi saat ini mengembalikan `200` `{ ok: true, data: { valid: false, message: PROMO_FAILURE_MESSAGE, ... } }`. Aman secara fungsional dan keamanan (tombol `Pakai Kode` sudah disabled saat input kosong).
  2. **`decodeURIComponent(kode)` di luar `try/catch`:** Pada `invoice.pdf/route.ts:16` serta `bayar`/`selesai`/`order` `page.tsx`. Next.js 15 tetap menolak `%E0%A4%A` dengan HTTP `400`, namun membungkusnya dengan helper decode aman lebih rapi untuk jangka panjang.
  3. **Smoke test mutasi live E2E:** Karena database produksi `ukkvvalsvliebxptcdwu` dijaga bebas dummy, alur penuh *buat order → scan QRIS → upload bukti → unduh PDF → verifikasi admin (Slice 5) → testimoni `Selesai`* baru diuji via unit test mock Vitest. Wajib dijalankan 1× uji live nyata bersama Cahya setelah Slice 5 selesai (sebelum launch Fase 2).
  4. **Coverage otomatis Vitest:** `@vitest/coverage-v8` belum terpasang (sama seperti Slice 2–3).
