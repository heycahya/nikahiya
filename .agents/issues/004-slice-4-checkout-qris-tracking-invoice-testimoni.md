# Issue 004 — [Fase 1 / Slice 4] Checkout 3 Langkah, QRIS Manual, Tracking Order, Invoice PDF & Testimoni

- **Fase:** Fase 1 — MVP (`Slice 4 dari 5`)
- **Repo:** `heycahya/nikahiya` (branch `main`)
- **Labels:** `fase-1`, `slice-4`
- **Peran Eksekutor:** Model B (Builder) → diverifikasi Model C (Tester) → perbaikan bug (jika ada) oleh Model D (Fixer)
- **Prasyarat:** Issue #1 (Slice 1, `75e777b`), Issue #2 (Slice 2, `6b5f9c0`, migrasi `0001..0004` ter-apply di Supabase `ukkvvalsvliebxptcdwu`), dan Issue #3 (Slice 3, `d221fde`) selesai
- **Sumber Acuan Tunggal:**
  - `.agents/docs/prd.md` (`v1.0 Final` — Section 2.1, 2.2, 3.1, 4, 5 `BR-01..BR-21`, 5.1, 5.3, 5.4, 5.5, 6 `F-14, F-16, F-17, F-19, F-20, F-26, F-28, F-34`, 7 `NFR-01..NFR-10`, 8.1, 12)
  - `.agents/docs/copy.md` (`v1.0 Final` — section *Testimoni / Form testimoni di halaman tracking*, *Checkout, pembayaran, dan invoice*, *Pesan WhatsApp untuk konsultasi*)
  - `.agents/docs/design.md` (`v1.0` — Section 2 Semantic Status, 3 Brand & QRIS Assets, 4 Typography `tabular-nums`, 7D Checkout 3 Langkah / Pembayaran QRIS / Tracking, 8, 9 Touch Target `360px`)
  - `AGENTS.md`

---

## 1. Tujuan Slice 4

Membangun seluruh alur transaksi pelanggan **tanpa login** di web Nikahiya.id yang terhubung langsung ke schema, RLS, private storage, dan RPC atomik **Supabase Slice 2**:

1. **Checkout 3 langkah** (`1 Data` → `2 Bayar` → `3 Selesai`) dimulai dari klik **Beli** pada card katalog (`/checkout?theme=<slug>`).
2. **Pembayaran QRIS manual lunas 100% di awal** memakai aset resmi `public/assets/images/qris-nikahiya.jpg` (atau URL dari `site_settings.qris_image_url`), batas bayar **1×24 jam**, upload bukti bayar ke bucket privat `payment-proofs`, dan **batal otomatis** lewat batas bayar beserta pengembalian kuota promo.
3. **Halaman Tracking Order** (`/order/[kode]?token=[tracking_token]`) untuk cek `Status Order`, `Status Pembayaran`, masa aktif link undangan (**1 tahun sejak tanggal acara**), upload ulang bukti bila `Bukti Ditolak`, dan **Invoice otomatis PDF** (`INV/NKH-2027-0001`).
4. **Formulir Testimoni terikat order** di halaman tracking yang **hanya muncul bila order berstatus `Selesai`**, 1 testimoni per order, avatar inisial (tanpa foto profil), ulasan maks `300` karakter, input rating bintang `1–5`, dan rata-rata rating produk per theme dibulatkan ke **`0.5` terdekat** oleh view `template_ratings_public`.

### In Scope (Wajib Dikerjakan di Slice 4)
1. **Rute Transaksional Pelanggan (semua `force-dynamic`, `robots: { index: false, follow: false }`):**
   - `GET /checkout?theme=<slug>` — **Langkah 1 (`1 Data`)**
   - `GET /checkout/bayar/[kode]?token=[tracking_token]` — **Langkah 2 (`2 Bayar`)**
   - `GET /checkout/selesai/[kode]?token=[tracking_token]` — **Langkah 3 (`3 Selesai`)**
   - `GET /order/[kode]?token=[tracking_token]` — **Halaman Tracking (`Status Order`) + Invoice PDF + Form Testimoni (kondisional `Selesai`)**
2. **API Route Handlers Server-Side (memakai `createAdminClient()` + validasi `zod` + `server-only`):**
   - `POST /api/checkout/validate-promo` — validasi kode promo & hitung ulang total bayar dari satu sumber hitungan (`src/lib/domain/pricing.ts`).
   - `POST /api/orders` — validasi input checkout & panggil RPC `create_order_atomic` via `createOrderFromCheckout()`.
   - `POST /api/orders/[kode]/payment-proof` — validasi token, cek kedaluwarsa `1×24 jam`, validasi file (size `<= 5 MB`, MIME & **magic bytes**), upload ke bucket privat `payment-proofs`, catat `payments` + update `orders` & `invoices` + `order_status_logs` (dengan rollback delete file bila insert/update DB gagal).
   - `GET /api/orders/[kode]/invoice.pdf?token=[tracking_token]` — generate & kirim file PDF `INV-NKH-YYYY-NNNN.pdf` berisi seluruh rincian wajib `copy.md` & `BR-13`.
   - `POST /api/orders/[kode]/testimonial` — validasi token & `testimonialInputSchema`, panggil RPC `submit_or_update_customer_testimonial`.
3. **Integrasi & Ekstensi Service Slice 2:**
   - Memperluas `src/lib/services/orders.ts` tanpa menduplikasi helper domain (`pricing.ts`, `order.ts`, `invoice.ts`, `storage.ts`).
   - Membuat generator PDF ringan di `src/lib/services/invoice-pdf.ts` (`server-only`, **tanpa dependency berat** seperti Puppeteer/Playwright/`@react-pdf/renderer`).
   - Menjalankan `cancelExpiredOrdersSafely()` secara otomatis (lazy) pada jalur baca/mutasi checkout, pembayaran, tracking, dan validasi promo agar order yang melewati `batas_bayar` `1×24 jam` langsung berubah menjadi `batal` & kuota promo kembali.
4. **Komponen UI Mobile-First (`360px` → `1280px`)** memakai token `design.md` (`#F6EDD9`, `#FAF5EA`, `#EFE3CA`, `#A3381E`, `#2B140E`, semantic status pills, `tabular-nums`, touch target `>= 44px`, input `font-size >= 16px` di mobile).
5. **Unit & Component Tests (`Vitest` + Testing Library)** + pembaruan `README.md`.

### Out of Scope (DILARANG Dikerjakan di Slice 4)
- **11 menu Dashboard Admin `/admin/*`** (Ringkasan, Order, verifikasi pembayaran manual, Produk CRUD, Promo/Campaign CRUD, Pelanggan, Invoice admin, Keuangan, Moderasi Testimoni, Konten & Harga, Pengaturan) *(masuk Slice 5)*.
- **Halaman detail produk** (`/produk/[slug]`) atau langkah tambahan antara card katalog dan `/checkout`.
- **Payment gateway** (Midtrans, Xendit, Tripay, dsb.), **transfer bank / nomor rekening**, sistem **DP / pembayaran bertahap / cicilan**, dan **verifikasi pembayaran otomatis**.
- **Registrasi / login pelanggan**.
- **Formulir testimoni publik** (di luar `/order/[kode]?token=...` milik order `Selesai`), unggah foto/video testimoni, atau balasan admin publik.
- **Data dummy / seed palsu** (order dummy, testimoni dummy, promo aktif contoh, atau kode promo contoh di placeholder/copy).
- Mengubah aset resmi `public/assets/images/qris-nikahiya.jpg`, repo `heycahya/wedding-invitation` (`invitation-templates/01-azure-modern`), domain/DNS `nikahiya.my.id`, atau menambahkan tautan/penyebutan Clicky.
- **`git commit` dan `git push` tanpa perintah eksplisit dari Cahya.**

---

## 2. Spesifikasi Teknis Low-Level

### 2.1 Reuse Artefak Slice 2 (Wajib Dipakai, Jangan Dibuat Ulang)

| Modul Slice 2 | Simbol yang Wajib Direuse |
| :--- | :--- |
| `supabase/migrations/0003_functions_and_views.sql` | RPC `create_order_atomic`, `cancel_expired_orders`, `submit_or_update_customer_testimonial`, view `template_ratings_public` (`ROUND(AVG(rating)::numeric * 2) / 2.0`), view `approved_testimonials_public` |
| `src/lib/domain/pricing.ts` | `formatRupiah`, `normalizePromoCode`, `isPromoCurrentlyActive`, `validatePromo`, `calculatePromoDiscount`, `calculateOrderPricing`, `roundToNearestHalf`, `PROMO_SUCCESS_MESSAGE`, `PROMO_FAILURE_MESSAGE` |
| `src/lib/domain/order.ts` | `checkoutInputSchema`, `testimonialInputSchema`, `isValidOrderCode`, `TRACKING_TOKEN_PATTERN`, `normalizeWhatsAppNumber`, `isOrderPaymentExpired`, `calculateInvitationActiveUntil`, `canCustomerSubmitOrEditTestimonial`, `TESTIMONIAL_MAX_LENGTH`, `DISPLAY_NAME_MAX_LENGTH` |
| `src/lib/domain/invoice.ts` | `buildInvoiceSnapshot`, `formatInvoiceDate`, `buildTrackingPath` |
| `src/lib/supabase/storage.ts` | `STORAGE_BUCKETS.paymentProofs`, `PAYMENT_PROOF_MAX_BYTES` (`5 MB`), `PAYMENT_PROOF_MIME_TYPES`, `validatePaymentProofFile`, `buildPaymentProofObjectPath` |
| `src/lib/services/settings.ts` | `getPublicSiteSettings()` (`hargaNormal`, `campaignAktifId`, `nomorWhatsAppOrder`, `qrisImageUrl`, `petunjukPembayaran`) |
| `src/lib/services/templates.ts` | `getActiveCatalogTemplates()` |
| `src/lib/services/orders.ts` | `cancelExpiredOrdersSafely()`, `createOrderFromCheckout()`, `getOrderTrackingByToken()` |
| `src/config/site.ts` | `buildWhatsAppUrl(themeName?, phoneNumber?)` |
| `src/types/domain.ts` | `ORDER_STATUS_LABELS`, `PAYMENT_STATUS_LABELS`, `TESTIMONIAL_STATUS_LABELS` |

---

### 2.2 Peta Direktori Baru / Diubah di Slice 4

```text
├── src/
│   ├── app/
│   │   ├── checkout/
│   │   │   ├── page.tsx                              # Langkah 1: 1 Data (Server Component, force-dynamic, noindex)
│   │   │   ├── bayar/[kode]/page.tsx                 # Langkah 2: 2 Bayar QRIS + Upload Bukti (force-dynamic, noindex)
│   │   │   └── selesai/[kode]/page.tsx               # Langkah 3: 3 Selesai / Order Diterima (force-dynamic, noindex)
│   │   ├── order/[kode]/page.tsx                     # Tracking Status Order + Invoice PDF + Form Testimoni (force-dynamic, noindex)
│   │   └── api/
│   │       ├── checkout/validate-promo/route.ts      # POST validasi kode promo server-side
│   │       └── orders/
│   │           ├── route.ts                          # POST buat order baru (create_order_atomic)
│   │           └── [kode]/
│   │               ├── payment-proof/route.ts        # POST upload bukti bayar ke bucket privat payment-proofs
│   │               ├── invoice.pdf/route.ts          # GET unduh PDF invoice (INV-NKH-YYYY-NNNN.pdf)
│   │               └── testimonial/route.ts          # POST kirim / ubah testimoni order Selesai
│   ├── components/
│   │   ├── checkout/
│   │   │   ├── CheckoutStepper.tsx                   # Indikator 3 langkah: 1 Data · 2 Bayar · 3 Selesai
│   │   │   ├── CheckoutDataForm.tsx                  # "use client" — form input + Pakai Kode + ringkasan + Buat Order
│   │   │   ├── PaymentDeadlineCountdown.tsx          # "use client" — hitung mundur 1x24 jam tabular-nums + auto-refresh
│   │   │   ├── QrisPaymentCard.tsx                   # "use client" — QRIS object-contain + total + upload bukti bayar
│   │   │   ├── OrderConfirmationCard.tsx             # Konfirmasi Order Diterima + copy kode/link + Unduh Invoice + WA
│   │   │   └── __tests__/
│   │   │       ├── CheckoutStepper.test.tsx
│   │   │       ├── CheckoutDataForm.test.tsx
│   │   │       └── QrisPaymentCard.test.tsx
│   │   └── order/
│   │       ├── OrderStatusPills.tsx                  # 2 pill terpisah: Status Order & Status Pembayaran
│   │       ├── OrderTrackingView.tsx                 # Rincian order, masa aktif 1 thn, link final, invoice, re-upload ditolak
│   │       ├── TestimonialForm.tsx                   # "use client" — form rating 1-5, ulasan <=300 char, nama tampilan, avatar inisial
│   │       └── __tests__/
│   │           ├── OrderTrackingView.test.tsx
│   │           └── TestimonialForm.test.tsx
│   └── lib/
│       ├── domain/
│       │   └── initials.ts                           # Helper pure getInitials (dipakai ulang TestimonialsSection & TestimonialForm)
│       └── services/
│           ├── orders.ts                             # Diperluas: submitPaymentProofForOrder, submitCustomerTestimonialForOrder, validatePromoCodeForCheckout, customerName di OrderTrackingDetail
│           ├── invoice-pdf.ts                        # Generator PDF A4 invoice (INV/NKH-YYYY-NNNN) tanpa lib berat
│           └── __tests__/
│               ├── invoice-pdf.test.ts
│               └── orders-slice4.test.ts
```

> Catatan: `src/components/landing/ProductCard.tsx` **tidak perlu diubah** — link `Beli` sudah mengarah ke `/checkout?theme=<slug>` dengan `prefetch={false}` dari Slice 3.

---

### 2.3 Kontrak API & Keamanan (`NFR-05`, `NFR-09`, `NFR-10`)

Seluruh API route wajib memakai response JSON konsisten (`{ ok: true, data }` / `{ ok: false, error }`), validasi `zod`, tidak pernah membocorkan `stack trace` / key rahasia / data pelanggan lain, dan header `Cache-Control: no-store`.

#### A. `POST /api/checkout/validate-promo`
- **Body:** `{ kodePromo: string }`
- **Proses server:**
  1. Jalankan `cancelExpiredOrdersSafely()` agar kuota order yang baru kedaluwarsa sudah kembali sebelum dicek.
  2. Trim & uppercase via `normalizePromoCode()`. Bila kosong → `400` dengan `PROMO_FAILURE_MESSAGE`.
  3. Query `promo_codes` via `createAdminClient()` mencocokkan kode (case-insensitive, `kode IS NOT NULL`).
  4. Ambil `hargaNormal` via `getGlobalPriceIdr()` (`site_settings.harga_normal`).
  5. Hitung memakai `calculateOrderPricing({ basePrice: hargaNormal, promo, inputCode })`.
- **Response `200`:**
  - Valid: `{ ok: true, data: { valid: true, message: "Kode promo dipakai. Total bayar sudah dipotong.", kode, namaCampaign, hargaAwal, potonganPromo, totalBayar } }`
  - Tidak valid / tidak aktif / di luar periode / kuota habis: `{ ok: true, data: { valid: false, message: "Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya.", hargaAwal, potonganPromo: 0, totalBayar: hargaAwal } }`
- **Keamanan:** Jangan mengembalikan nilai `kuota`, `kuota_terpakai`, daftar promo lain, atau pesan spesifik yang membedakan "kode ada tapi kuota habis" vs "kode tidak ada".

#### B. `POST /api/orders`
- **Body:** `CheckoutInput` (`namaPemesan`, `nomorWhatsApp`, `email`, `namaMempelaiWanita`, `namaMempelaiPria`, `tanggalAcara`, `templateSlug`, `kodePromo?`, `catatan?`).
- **Proses server:**
  1. Jalankan `cancelExpiredOrdersSafely()`.
  2. Validasi seluruh field dengan `checkoutInputSchema`.
  3. Tolak `tanggalAcara` tidak valid (`400`).
  4. Panggil `createOrderFromCheckout(parsed, "web")` yang mengeksekusi RPC `create_order_atomic` (satu transaksi atomik membuat `customers`, `order_sequences`, `orders` dengan `kode_order` `NKH-YYYY-NNNN` & `tracking_token` & `batas_bayar = now() + 24h` & `link_aktif_sampai = tanggal_acara + 1 year`, `invoices` dengan `INV/NKH-YYYY-NNNN`, `order_status_logs`, dan reservasi kuota promo).
  5. Catatan `NFR-10`: harga awal, potongan promo, dan `total_bayar` **selalu dihitung ulang di database**, mengabaikan angka apa pun dari client.
- **Response `201`:** `{ ok: true, data: { kodeOrder, trackingToken, nomorInvoice, hargaAwal, potonganPromo, totalBayar, batasBayar, nextUrl: "/checkout/bayar/<kode>?token=<token>" } }`.
- **Error:** `400` untuk validasi field / template tidak aktif / kode promo tidak valid (dengan pesan exact `PROMO_FAILURE_MESSAGE` bila error promo); `500` untuk kegagalan tak terduga tanpa detail internal.

#### C. `POST /api/orders/[kode]/payment-proof`
- **Content-Type:** `multipart/form-data` (`token`: string, `file`: `File`)
- **Proses server:**
  1. Validasi `kode` (`isValidOrderCode`) dan `token` (`TRACKING_TOKEN_PATTERN`); jika tidak cocok → `404`.
  2. Jalankan `cancelExpiredOrdersSafely()` **sebelum** membaca status order, sehingga order yang baru melewati `1×24 jam` langsung berstatus `batal` dan menolak upload telat!
  3. Ambil order dengan kecocokan **kedua** `kode_order` & `tracking_token`; jika tidak ada → `404`.
  4. Cek guard status:
     - Jika `order.status_order === "batal"` → `409` (`"Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin via WhatsApp kalau kamu masih mau order."`).
     - Jika `order.status_order !== "baru"` atau `order.status_pembayaran === "lunas_terverifikasi"` → `409`.
     - Jika `order.status_pembayaran === "bukti_diunggah"` → `409` (`"Bukti bayar kamu sudah masuk dan sedang menunggu verifikasi admin."`).
     - Hanya `menunggu_pembayaran` dan `bukti_ditolak` yang boleh mengunggah bukti baru (`BR-11` & `copy.md:359`).
  5. Validasi file:
     - `validatePaymentProofFile({ size, type, name })` (`> 0`, `<= 5 MB`, MIME `image/jpeg`, `image/png`, `image/webp`, `application/pdf`).
     - **Validasi magic bytes** dari `ArrayBuffer`:
       - JPEG: `FF D8 FF`
       - PNG: `89 50 4E 47 0D 0A 1A 0A`
       - WEBP: `RIFF` (offset 0) + `WEBP` (offset 8)
       - PDF: `%PDF-` (`25 50 44 46 2D`)
       - Jika magic bytes tidak cocok dengan MIME → `400`.
  6. Upload ke bucket privat `payment-proofs` (`createAdminClient().storage.from("payment-proofs").upload(objectPath, buffer, { contentType: file.type, upsert: false })`) memakai `buildPaymentProofObjectPath(kodeOrder, file.name)`.
  7. Insert baris ke `public.payments` (`order_id`, `nominal: order.total_bayar`, `metode: "QRIS"`, `bukti_bayar_url: objectPath`, `status_verifikasi: "menunggu"`), update `orders.status_pembayaran = "bukti_diunggah"`, update `invoices.status_bayar = "bukti_diunggah"`, dan insert `order_status_logs` (`jenis: "status_pembayaran"`, `dari_status: prevStatus`, `ke_status: "bukti_diunggah"`, `diubah_oleh: "pelanggan"`, `catatan: "Bukti bayar QRIS diunggah pelanggan"`).
  8. **Rollback safety:** jika langkah 7 gagal, hapus `objectPath` dari bucket `payment-proofs` agar tidak meninggalkan orphan file privat.
  9. **DILARANG** mengubah `status_pembayaran` menjadi `lunas_terverifikasi` di endpoint ini (`BR-11`).
- **Response `201`:** `{ ok: true, data: { paymentId, statusPembayaran: "bukti_diunggah", message: "Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok.", nextUrl: "/checkout/selesai/<kode>?token=<token>" } }`.

#### D. `GET /api/orders/[kode]/invoice.pdf?token=[tracking_token]`
- **Validasi:** `isValidOrderCode(kode)` + `TRACKING_TOKEN_PATTERN.test(token)` + cocokan DB `orders` + `invoices` (jika tidak valid/tidak ada → `404`). Jalankan `cancelExpiredOrdersSafely()` dulu agar status bayar mutakhir.
- **Generator PDF (`src/lib/services/invoice-pdf.ts`):**
  - Rekomendasi utama: **pure-TS PDF 1.4 generator** (A4 `595×842 pt`, font standar Type1 `Helvetica` & `Helvetica-Bold`, kalkulasi `xref` byte offset akurat, sanitasi ASCII aman, 0 dependency tambahan sehingga aman untuk React 19, Vercel Free Tier, dan Android ARM64). *(Alternatif jika benar-benar diperlukan: `pdf-lib` pure-JS kecil, tanpa library berat Puppeteer/Playwright/`@react-pdf/renderer`.)*
  - Wajib memuat seluruh field `copy.md:366` & `BR-13`:
    - Brand `Nikahiya.id — Disambut Sebelum Datang.`
    - **Nomor Invoice** (`INV/NKH-YYYY-NNNN`)
    - **Tanggal** (`formatInvoiceDate(invoice.dibuat_pada)` WIB)
    - **Kode Order** (`order.kode_order`)
    - **Nama Pelanggan** (`invoice.nama_pelanggan`)
    - **Tema** (`invoice.template`) & Mempelai (`${nama_mempelai_wanita} & ${nama_mempelai_pria}`) + Tanggal Acara + Masa Aktif Link (`link_aktif_sampai`)
    - **Harga** (`formatRupiah(invoice.harga)`)
    - **Potongan Promo** (`formatRupiah(invoice.potongan_promo)`)
    - **Total Bayar** (`formatRupiah(invoice.total_bayar)`)
    - **Status Bayar** (`PAYMENT_STATUS_LABELS[invoice.status_bayar]`)
    - Metode pembayaran: `QRIS — Lunas 100% di awal` & ringkasan kebijakan refund `copy.md`.
- **Response `200`:**
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="INV-<kode>.pdf"`
  - `Cache-Control: no-store`
  - `X-Content-Type-Options: nosniff`

#### E. `POST /api/orders/[kode]/testimonial`
- **Body:** `{ token: string, rating: number, ulasan: string, namaTampilan: string }`
- **Catatan Penting Tipe Rating (`BR-20` vs `BR-21` & SQL schema `0001:179`):**
  - Input rating pelanggan per order adalah **bilangan bulat `1..5` bintang** (`testimonials.rating smallint CHECK (rating BETWEEN 1 AND 5)`).
  - **Rata-rata rating produk** per theme yang tampil di card katalog dibulatkan ke **`0.5` terdekat** oleh view `template_ratings_public` (`(ROUND(AVG(rating)::numeric * 2) / 2.0)::numeric(2, 1)`) dan `roundToNearestHalf()` di `src/lib/domain/pricing.ts`.
- **Proses server:**
  1. Validasi `kode` (`isValidOrderCode`), `token` (`TRACKING_TOKEN_PATTERN`), dan payload (`testimonialInputSchema`: `rating` int `1..5`, `ulasan` `1..300` char, `namaTampilan` `1..80` char).
  2. Lookup order berdasarkan `kode_order` + `tracking_token`; jika tidak ada → `404`.
  3. Panggil RPC `submit_or_update_customer_testimonial(p_order_id, p_tracking_token, p_rating, p_ulasan, p_nama_tampilan)` via `createAdminClient()`.
  4. Bila RPC menolak (order belum `selesai` atau testimoni sudah dimoderasi admin) → `409` dengan pesan jelas.
- **Response `200`:** `{ ok: true, data: { testimonialId, statusModerasi: "menunggu_persetujuan", message: "Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui." } }`.

#### F. Ekstensi `src/lib/services/orders.ts`
- Pastikan `OrderTrackingDetail` menyertakan `customerName: string` (diambil dari `customers.nama` hanya setelah `kode_order` + `tracking_token` cocok, fallback ke `invoice?.nama_pelanggan ?? ""`) sebagai nilai awal input `namaTampilan` pada `TestimonialForm`.
- Semua panggilan ke Supabase service role tetap dibungkus `"server-only"`.

---

### 2.4 Spesifikasi Detail UI per Halaman (`copy.md` & `design.md` Sec 7D)

Semua halaman di bawah memakai kanvas `var(--color-canvas)` (`#F6EDD9`), `CheckoutStepper` konsisten (`1 Data` · `2 Bayar` · `3 Selesai`) untuk seluruh `/checkout/**`, `tabular-nums` + `font-mono` untuk kode order/invoice/harga/countdown, seluruh tombol/input `min-h-[44px]`, dan input teks `text-[16px]` di mobile (`360px`) agar tidak auto-zoom.

#### 1. `GET /checkout?theme=<slug>` — Langkah 1: `1 Data`
- **Stepper:** `1 Data` (aktif `#A3381E`), `2 Bayar`, `3 Selesai`.
- **Header:** `Checkout`.
- **Resolusi tema:**
  - Cari `theme` aktif di Supabase berdasarkan query `theme` (`slug`).
  - Jika query `theme` kosong / tidak ditemukan / nonaktif → tampil kartu ramah `"Tema belum dipilih atau tidak tersedia"` dengan tombol `Lihat Tema` → `/#produk` (jangan memalsukan tema atau membuat fallback dummy).
- **Layout:** `1` kolom di `360px` (Form lalu Ringkasan + `Buat Order`), `12` kolom di desktop (`7` kolom Form kiri, `5` kolom Ringkasan kanan sticky).
- **Kolom Form (persis `copy.md:298-307`, semua wajib kecuali `Kode Promo` & `Catatan`):**
  1. `Nama Pemesan` (required)
  2. `Nomor WhatsApp` (required, `inputMode="tel"`)
  3. `Email` (required, `type="email"`)
  4. `Nama Mempelai Wanita` (required)
  5. `Nama Mempelai Pria` (required)
  6. `Tanggal Acara` (required, `type="date"`)
  7. `Kode Promo (hanya berlaku kalau ada campaign / kode promo yang aktif di dashboard)` + tombol **`Pakai Kode`** (tanpa placeholder kode promo contoh!)
     - Pesan berhasil exact: `"Kode promo dipakai. Total bayar sudah dipotong."`
     - Pesan gagal exact: `"Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya."`
  8. `Catatan (opsional)` (`textarea`)
- **Ringkasan Harga (`bg-[var(--color-surface-card)]`):**
  - `Tema` (read-only dari card produk — nama + thumbnail kecil `object-cover`, tidak diisi manual!)
  - `Harga` (`formatRupiah(hargaNormal)` dari Supabase `site_settings.harga_normal`)
  - `Potongan Promo` (hanya tampil jika ada campaign otomatis aktif tanpa kode **atau** kode promo valid)
  - `Total Bayar` (`tabular-nums`, menonjol)
  - Keterangan harga resmi & tombol primer **`Buat Order`** (`disabled` saat submit untuk cegah double order).
  - Catatan di bawah tombol (persis `copy.md:312`):
    `"Bayar lunas via QRIS dalam 1x24 jam setelah order dibuat. Lewat dari itu order otomatis batal. Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap diterima."`
- **Larangan keras:** Tidak ada pilihan transfer bank, rekening, e-wallet manual, payment gateway, DP, atau cicilan.

#### 2. `GET /checkout/bayar/[kode]?token=[tracking_token]` — Langkah 2: `2 Bayar`
- **Stepper:** `1 Data` (centang `#2E6F40`), `2 Bayar` (aktif `#A3381E`), `3 Selesai`.
- **Guard:** Token salah / kode tidak valid → `notFound()`. Jalankan `cancelExpiredOrdersSafely()` saat render.
- **Card Fokus (`qris-payment-card`, `max-w-[520px] mx-auto`, `bg-[var(--color-surface-soft)]`):**
  - Header: `Pembayaran` + Kode Order (`font-mono tabular-nums`).
  - Nominal: `Total Bayar` (`formatRupiah(order.total_bayar)`).
  - **Kondisi Order `batal` / kedaluwarsa:** tampil banner error (`bg-[var(--color-error-surface)] text-[var(--color-error)]`) dengan teks exact `copy.md:328`:
    `"Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin via WhatsApp kalau kamu masih mau order."` + tombol **`Konsultasi WA`**, **tanpa** form upload bukti.
  - **Kondisi `lunas_terverifikasi` atau `bukti_diunggah`:** tampil status yang sesuai + tautan langsung ke `/checkout/selesai/[kode]?token=...` dan `/order/[kode]?token=...`.
  - **Kondisi `menunggu_pembayaran` atau `bukti_ditolak` (dan `status_order === "baru"`):**
    - Jika `bukti_ditolak`, tampil pesan exact `copy.md:359`: `"Bukti bayar ditolak. Upload ulang bukti bayarnya, atau hubungi admin via WhatsApp."`
    - Badge batas waktu (`bg-[var(--color-warning-surface)] text-[var(--color-warning)]`) menampilkan `PaymentDeadlineCountdown` (`HH:MM:SS` `tabular-nums` + jam/tanggal `batas_bayar` WIB) dan teks exact `copy.md:323`: `"Selesaikan pembayaran dalam 1x24 jam sejak order dibuat. Lewat dari itu order otomatis batal."`
    - Instruksi exact dari `site_settings.petunjuk_pembayaran` (default `copy.md:321`: `"Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya."`).
    - Gambar QRIS asli dari `site_settings.qris_image_url` (default `/assets/images/qris-nikahiya.jpg`) dalam **frame putih bersih** (`bg-white border border-[var(--color-hairline)] p-4 rounded-[var(--radius-md)]`), memakai **`object-contain` (dilarang `object-cover` agar QR tidak terpotong!)**.
    - Catatan refund exact `copy.md:324`: `"Pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai tidak bisa direfund. Jika Nikahiya yang membatalkan order, pembayaran dikembalikan penuh."`
    - Form upload **`Upload Bukti Bayar`**: input file (`accept="image/jpeg,image/png,image/webp,application/pdf"`, `min-h-[44px]`), info batas `JPG, PNG, WEBP, atau PDF (maks. 5 MB)`, preview nama/ukuran file (dan thumbnail untuk gambar) sebelum submit, tombol primer **`Kirim Bukti Bayar`**.
    - Setelah sukses upload → redirect ke `/checkout/selesai/[kode]?token=[tracking_token]`.

#### 3. `GET /checkout/selesai/[kode]?token=[tracking_token]` — Langkah 3: `3 Selesai`
- **Stepper:** `1 Data` (centang), `2 Bayar` (centang), `3 Selesai` (aktif `#A3381E`).
- **Guard:** Token salah / kode tidak valid → `notFound()`.
- **Konten (`OrderConfirmationCard`, persis `copy.md:338-345`):**
  - Header: `Order Diterima`
  - Banner konfirmasi exact `copy.md:327`: `"Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok."` (hanya bila `status_pembayaran === "bukti_diunggah"`).
  - Penjelasan: `"Simpan kode order dan link tracking di bawah ini. Kamu bisa cek status order, status pembayaran, dan invoice dari link itu, tanpa perlu login."`
  - Kartu info dengan tombol **Salin** (`min-h-[44px]`):
    - `Kode Order`: `NKH-YYYY-NNNN` (`font-mono tabular-nums`)
    - `Invoice`: `INV/NKH-YYYY-NNNN` (`font-mono tabular-nums`)
    - `Link Tracking`: `/order/NKH-YYYY-NNNN?token=...` (link clickable + tombol salin)
  - 2 tombol CTA (`min-h-[44px]`):
    - **`Unduh Invoice`** → `/api/orders/[kode]/invoice.pdf?token=[tracking_token]`
    - **`Konsultasi WA`** → `buildWhatsAppUrl(templateName, nomorWhatsAppOrder)` (`target="_blank" rel="noopener noreferrer"`)
  - Catatan status: `"Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap diterima. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x."`

#### 4. `GET /order/[kode]?token=[tracking_token]` — Halaman Tracking (`Status Order`)
- **Guard:** Token salah / kode tidak valid → `notFound()`. Jalankan `cancelExpiredOrdersSafely()` saat render.
- **Header:** `Status Order` + `Kode Order` (`font-mono tabular-nums`).
- **2 Status Pill Terpisah (`OrderStatusPills`, warna semantik `design.md` Sec 2):**
  - `Status Order`: `Baru` / `Dikerjakan` / `Revisi` / `Selesai` / `Batal`
  - `Status Pembayaran`: `Menunggu Pembayaran` / `Bukti Diunggah` / `Lunas / Terverifikasi` / `Bukti Ditolak`
- **Banner Kondisional:**
  - Bila `status_order === "batal"`: pesan exact `copy.md:328` + tombol `Konsultasi WA`.
  - Bila `status_order === "baru"` dan `status_pembayaran === "menunggu_pembayaran"`: tampil `PaymentDeadlineCountdown` + tombol primer **`Lanjut Pembayaran QRIS`** → `/checkout/bayar/[kode]?token=...`.
  - Bila `status_order === "baru"` dan `status_pembayaran === "bukti_ditolak"`: pesan exact `copy.md:359` + tombol **`Upload Ulang Bukti Bayar`** → `/checkout/bayar/[kode]?token=...` + `Konsultasi WA`.
  - Bila `status_pembayaran === "bukti_diunggah"`: pesan `"Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok."`.
- **Rincian Order & Masa Aktif Link (`1 tahun` dari tanggal acara):**
  - Nama Mempelai (`${wanita} & ${pria}`), Tema, Tanggal Acara (format `id-ID`), **Link Aktif Sampai** (`link_aktif_sampai` atau `calculateInvitationActiveUntil(order.tanggal_acara)`), dan tautan **Link Undangan Final** jika `order.link_undangan_final` sudah diisi admin & belum dinonaktifkan.
- **Kartu `Invoice`:**
  - Nomor Invoice (`INV/NKH-YYYY-NNNN`), Tanggal, Nama Pelanggan, Tema, Harga, Potongan Promo, Total Bayar, Status Bayar.
  - Tombol **`Unduh Invoice`** → `/api/orders/[kode]/invoice.pdf?token=[tracking_token]`.
  - Tombol **`Konsultasi WA`** (`buildWhatsAppUrl(templateName, nomorWhatsAppOrder)`).
- **Formulir Testimoni (`TestimonialForm`, persis `copy.md:204-215` — HANYA dirender jika `order.status_order === "selesai"`):**
  - Jika `order.status_order !== "selesai"` → **tidak dirender sama sekali di DOM (`return null`)**.
  - Saat `status_order === "selesai"`:
    - Header: `Kasih rating buat undanganmu`
    - Penjelasan: `Ceritain pengalamanmu pesan di Nikahiya. Testimonimu tampil di website setelah admin cek dulu.`
    - Preview avatar inisial (dari `getInitials(namaTampilan)` — tanpa upload foto profil!)
    - `Rating` (selector interaktif 5 bintang, integer `1–5`, tombol aksesibel `min-w-[44px] min-h-[44px]`, `aria-label="Beri rating X dari 5"`)
    - `Ulasan (maks. 300 karakter)` (`textarea` `maxLength={300}` + penghitung `N/300` `tabular-nums`)
    - `Nama yang ditampilkan` (default otomatis dari `customerName`, boleh diubah pelanggan)
    - Tombol **`Kirim Testimoni`** (atau `Perbarui Testimoni` saat sudah ada testimoni berstatus `menunggu_persetujuan`)
    - Pesan setelah kirim: `"Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui."`
    - Catatan ubah: `"Kamu masih bisa ubah rating, ulasan, dan nama tampilan selama testimonimu belum dicek admin. Setelah dicek, hubungi admin via WhatsApp kalau mau mengubahnya."`
    - **Terkunci (`read-only`)** jika testimoni sudah dimoderasi (`disetujui` / `ditolak` / `disembunyikan`), menampilkan status moderasi & pesan menghubungi admin via WhatsApp.

---

## 3. Acceptance Criteria (Definisi Selesai)

Slice 4 dinyatakan **LOLOS** apabila seluruh poin berikut terpenuhi:

- [ ] **AC-01 (Build, Typecheck, Lint & Test):** `typecheck`, `lint`, `vitest run`, dan `next build` semuanya lulus (`exit 0`) tanpa error baru; seluruh test Slice 1–3 tetap lulus ditambah unit/component test Slice 4.
- [ ] **AC-02 (Checkout 3 Langkah & Indikator Konsisten):** `/checkout?theme=<slug>`, `/checkout/bayar/[kode]?token=...`, dan `/checkout/selesai/[kode]?token=...` menampilkan stepper `1 Data`, `2 Bayar`, `3 Selesai` persis `copy.md`, dengan `robots: noindex` dan tanpa akun login pelanggan.
- [ ] **AC-03 (Form Langkah 1 & Validasi Promo Server-Side):** Seluruh 6 kolom wajib (`Nama Pemesan`, `Nomor WhatsApp`, `Email`, `Nama Mempelai Wanita`, `Nama Mempelai Pria`, `Tanggal Acara`), `Tema` read-only otomatis dari query `?theme=<slug>`, `Kode Promo` + `Pakai Kode` (validasi server-side `POST /api/checkout/validate-promo`, pesan exact `copy.md`, tanpa kode promo contoh), dan `Catatan (opsional)` bekerja serta `Total Bayar` selalu dihitung ulang server/DB (`NFR-10`).
- [ ] **AC-04 (QRIS Manual 100%, Batas 1×24 Jam & Batal Otomatis):** Langkah 2 menampilkan gambar QRIS resmi (`site_settings.qris_image_url` → `/assets/images/qris-nikahiya.jpg`) dengan `object-contain` di dalam frame putih bersih, nominal lunas 100%, `PaymentDeadlineCountdown` `1×24 jam`, catatan refund `copy.md`, dan upload bukti bayar privat (`<= 5 MB`, JPEG/PNG/WEBP/PDF + validasi magic bytes) ke bucket `payment-proofs`. Mengunggah bukti **tidak** otomatis mengubah status ke `Lunas / Terverifikasi`. Order lewat `1×24 jam` dibatalkan otomatis via `cancel_expired_orders` dan kuota promo kembali.
- [ ] **AC-05 (Tracking Order & Keamanan Token):** Kode order `NKH-YYYY-NNNN` dan nomor invoice `INV/NKH-YYYY-NNNN` terbentuk otomatis via `create_order_atomic`. `/order/[kode]?token=[tracking_token]` menolak akses tanpa token atau dengan token salah (`404`, nol kebocoran PII), menampilkan 2 status pill terpisah (`Status Order` & `Status Pembayaran`), masa aktif link **1 tahun sejak tanggal acara**, serta jalur upload ulang bukti bila status `Bukti Ditolak`.
- [ ] **AC-06 (Invoice Otomatis Download PDF):** `GET /api/orders/[kode]/invoice.pdf?token=[tracking_token]` menghasilkan file PDF valid (`%PDF-`, `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="INV-<kode>.pdf"`) memuat seluruh field wajib `copy.md:366` & `BR-13` (tanpa menambah dependency berat di luar batas gratis Vercel).
- [ ] **AC-07 (Testimoni Terikat Order `Selesai`):** Form testimoni **tidak ada di DOM** selama `status_order !== 'selesai'`; hanya muncul di `/order/[kode]?token=...` saat `Selesai`. Validasi server & DB menegakkan 1 testimoni per order, input rating integer `1–5` (rata-rata rating produk dibulatkan ke `0.5` terdekat lewat view `template_ratings_public`), ulasan maks `300` karakter, avatar inisial tanpa upload foto, bisa diubah saat `menunggu_persetujuan`, dan terkunci setelah dimoderasi.
- [ ] **AC-08 (Mobile-First `360px` & Desktop `1280px`):** Seluruh 4 halaman baru bebas horizontal overflow (`scrollWidth <= innerWidth`), touch target tombol/input `>= 44px`, input mobile `font-size >= 16px`, palet warna konsisten `design.md` (`#F6EDD9`, `#FAF5EA`, `#EFE3CA`, `#A3381E`, `#2B140E`), `0` console error / JS exception.
- [ ] **AC-09 (Keamanan & Anti-Leak):** `SUPABASE_SERVICE_ROLE_KEY` tidak bocor ke `.next/static/`, tidak ada object URL publik untuk `payment-proofs`, rollback file dijalankan bila DB gagal setelah upload, dan file berbahaya yang disamarkan ditolak magic-bytes check.
- [ ] **AC-10 (Guardrails & Batas Scope):** Tidak ada menu Dashboard Admin Slice 5 (`/admin/*` tetap hanya stub + login Slice 2), tidak ada `/produk/[slug]`, tidak ada payment gateway / transfer bank / rekening / DP / cicilan / Clicky, tidak ada dummy data tertinggal di DB live, file `qris-nikahiya.jpg` (`147401` byte, SHA-256 `ff2d91a1...`) & repo `heycahya/wedding-invitation` & domain/DNS `nikahiya.my.id` tidak tersentuh, dan tidak ada `git commit`/`git push` otomatis.

---

## 4. Panduan Pengujian untuk Model C (Tester)

1. Jalankan static checks & build: `typecheck`, `lint`, `vitest run` (seluruh test Slice 1–3 + unit/component test baru Slice 4), dan `next build`.
2. Uji keamanan & kontrak API:
   - `POST /api/orders` dengan payload valid/invalid & harga palsu dari client (pastikan server tetap memakai harga Supabase).
   - `POST /api/checkout/validate-promo` dengan kode kosong/salah (pastikan pesan exact `PROMO_FAILURE_MESSAGE`).
   - `POST /api/orders/[kode]/payment-proof` dengan token salah (`404`), file > `5 MB` (`400`), file teks yang diubah ekstensi `.jpg` (`400` magic bytes), order kedaluwarsa (`409`), dan order yang sudah `bukti_diunggah` (`409`).
   - `GET /api/orders/[kode]/invoice.pdf` tanpa/dengan token salah (`404`) dan token valid (`200`, header `application/pdf`, byte awal `%PDF-`).
   - `POST /api/orders/[kode]/testimonial` untuk order belum `Selesai` (`409`), ulasan `> 300` char (`400`), dan rating di luar `1..5` (`400`).
3. Uji live Chrome CDP viewport **`360×800`** & **`1280×800`**:
   - Cek `/checkout?theme=01-azure-modern` (form, theme otomatis read-only, ringkasan harga `Rp219.000`, `overflowPass: true`, `minHeight >= 44px`, `fontSize >= 16px`).
   - Cek `/checkout` tanpa `?theme=` menampilkan state ramah dengan link ke `/#produk`.
   - Cek `/checkout/bayar/...` menampilkan QRIS utuh (`object-contain`, tidak terpotong), countdown `1×24 jam`, dan form upload bukti bayar.
   - Cek `/order/NKH-2027-0001` tanpa `?token=` mengembalikan `404` tanpa kebocoran data.
4. *(Kebersihan DB live)*: Bila pengujian end-to-end membuat baris tes di Supabase live `ukkvvalsvliebxptcdwu`, **wajib dibersihkan kembali** (atau utamakan uji API/RPC dengan mock di Vitest) agar database produksi tetap bersih tanpa order/testimoni dummy!
5. Audit guardrails: `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY`, `qris-nikahiya.jpg` utuh, tidak ada `/produk/[slug]`, tidak ada payment gateway/rekening/DP/Clicky, `invitation-templates` tidak tersentuh.
6. Tulis test report di `.agents/reports/004-slice-4-test-report.md` beserta pesan update untuk Mamat.
