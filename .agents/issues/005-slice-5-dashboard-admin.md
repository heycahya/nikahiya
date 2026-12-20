# Issue 005 — [Fase 1 / Slice 5] Dashboard Admin 11 Menu (`/admin`)

- **Fase:** Fase 1 — MVP (`Slice 5 dari 5` — penutup MVP sebelum Fase 2 Launch)
- **Repo:** `heycahya/nikahiya` (branch `main`)
- **Labels:** `fase-1`, `slice-5`
- **Peran Eksekutor:** Model B (Builder) → diverifikasi Model C (Tester) → perbaikan bug (jika ada) oleh Model D (Fixer)
- **Prasyarat:**
  - Issue #1 (Slice 1, `75e777b`) — Bootstrap & design tokens
  - Issue #2 (Slice 2, `6b5f9c0`) — Schema 11 tabel, RLS, Storage, RPC, `middleware.ts`, `/admin/login`, `src/lib/auth/admin.ts`
  - Issue #3 (Slice 3, `d221fde`) — Landing Page & Katalog Template Supabase-backed
  - Issue #4 (Slice 4, `e1c5d7f`) — Checkout 3 langkah, QRIS manual, Tracking, Invoice PDF, Testimoni
- **Sumber Acuan Tunggal:**
  - `.agents/docs/prd.md` (`v1.0 Final` — Section 2.1, 2.2, 4, 5 `BR-01..BR-21`, 5.1, 5.3, 5.5, 6 `F-06..F-10, F-12, F-13, F-18, F-19, F-21..F-25, F-27..F-34`, 6.2 `11 Menu Dashboard`, 7 `NFR-01..NFR-10`, 8.1, 12)
  - `.agents/docs/copy.md` (`v1.0 Final` — section *Dashboard*, *Testimoni di dashboard*, dan konsistensi istilah status)
  - `.agents/docs/design.md` (`v1.0` — Section 2 Semantic Status, 7E Dashboard Admin, 8, 9 Mobile-First `360px` & Stacked Cards)
  - `AGENTS.md`

---

## 1. Tujuan Slice 5

Mengganti stub `src/app/admin/page.tsx` dari Slice 2 menjadi **Dashboard Admin lengkap 11 menu** untuk operator tunggal Nikahiya.id di bawah `/admin`, mobile-first (`360px` drawer + stacked cards, `>= 1024px` sidebar `240px` + tabel), seluruhnya terhubung ke data & logic Supabase **Slice 2, 3, dan 4** tanpa hardcode, tanpa dummy data, dan tanpa membangun ulang auth/guard Slice 2.

### In Scope (Wajib Dikerjakan di Slice 5)
1. **Memakai Ulang Auth & Guard Slice 2 (DILARANG Bikin Ulang):**
   - Pertahankan `src/middleware.ts` (`matcher: ["/admin/:path*"]`), `src/lib/auth/admin.ts` (`getAuthenticatedAdmin`, `requireAdminUser`, `findRegisteredAdmin`), `src/app/admin/login/*`, dan `signOutAdmin`.
   - Pindahkan stub `src/app/admin/page.tsx` ke dalam route group `src/app/admin/(dashboard)/page.tsx` (hapus file stub lama agar tidak konflik route `/admin`), sehingga seluruh 11 halaman dashboard memakai `AdminShell` sementara `/admin/login` tetap bersih tanpa sidebar.
2. **11 Menu Dashboard Resmi (Urut Persis PRD Section 6.2 & `copy.md`):**
   1. **Ringkasan** (`/admin`)
   2. **Order** (`/admin/order`)
   3. **Pembayaran** (`/admin/pembayaran`)
   4. **Produk** (`/admin/produk`)
   5. **Promo / Campaign** (`/admin/promo`)
   6. **Pelanggan** (`/admin/pelanggan`)
   7. **Invoice** (`/admin/invoice`)
   8. **Keuangan** (`/admin/keuangan`)
   9. **Testimoni** (`/admin/testimoni`)
   10. **Konten & Harga** (`/admin/konten`)
   11. **Pengaturan** (`/admin/pengaturan`)
3. **API Routes Admin Terproteksi (`/api/admin/**`):**
   - Seluruh endpoint **wajib** memanggil `getAuthenticatedAdmin()` di baris pertama (**fail-closed HTTP `401`**, karena `middleware.ts` hanya mematch `/admin/:path*` dan **bukan** `/api/admin/:path*`).
   - Memakai `createAdminClient()` + validasi `zod` + header `Cache-Control: no-store`.
4. **Aksi Inti Wajib:**
   - **Verifikasi pembayaran QRIS** (`Setujui` / `Tolak`) wajib lewat RPC `verify_order_payment` (melihat bukti via **signed URL** privat `10 menit`).
   - **Kelola & ubah status order** sesuai mesin transisi `canTransitionOrderStatus()`, aktifkan kembali order batal via RPC `reactivate_cancelled_order`, tambah order manual WA via RPC `create_order_atomic` (`p_sumber_order: 'manual_whatsapp'`), catat `catatan_admin`, isi `link_undangan_final`, nonaktifkan link undangan, aksi cepat WA / salin kode / buka tracking & invoice.
   - **Moderasi testimoni** (`Setujui`, `Tolak`, `Sembunyikan`, `Tampilkan Lagi`, `Atur Urutan`, `Hapus`, `Lihat Order`) — **dilarang** ada fitur edit rating/ulasan maupun buat testimoni manual (`BR-18`, `BR-19`).
   - **Promo / Campaign CRUD** (default kosong/nonaktif `BR-02`), sinkron dengan `site_settings.campaign_aktif_id` agar otomatis tampil/hilang di landing page, katalog, dan checkout.
   - **Atur harga global & konten dasar** di `Konten & Harga` (`harga_normal`, `teks_faq`, `teks_landing`, ringkasan teks campaign aktif) tanpa ubah kode (`BR-01`, `F-10`, `F-29`, `F-32`).
   - **Ekspor CSV aman (UTF-8 BOM + anti formula-injection)** untuk Order, Pelanggan (dengan segmen broadcast manual WA), dan Rekap Keuangan (`F-13`, `F-21`, `F-22`, `F-25`).
   - **Upload file admin aman** (MIME + magic bytes): cover produk ke bucket `template-covers` (`<= 2 MB`), file QRIS pengganti ke bucket `site-assets` (`<= 2 MB`).
   - **Ganti kata sandi admin** via `supabase.auth.updateUser({ password })` (bukan service role).
5. **Unit & Component Tests (`Vitest` + Testing Library)** + pembaruan `README.md`.

### Out of Scope (DILARANG Dikerjakan di Slice 5)
- Membangun ulang `/admin/login`, `src/middleware.ts`, atau menambah multi-admin / registrasi akun.
- **Input angka achievement bebas**, **input rating produk bebas**, **buat testimoni manual**, atau **edit teks/rating testimoni pelanggan** (`BR-18`, `BR-19`, `copy.md:392`).
- **Broadcast WhatsApp otomatis dari dalam dashboard** (hanya ekspor CSV untuk broadcast manual admin di WhatsApp, `BR-15`).
- **Akuntansi double-entry / pajak / laba-rugi formal** (hanya rekap pemasukan pembayaran `terverifikasi`, `BR-14`).
- **Payment gateway, transfer bank/rekening, DP/cicilan, atau verifikasi pembayaran otomatis.**
- **Data dummy / seed palsu** (order dummy, testimoni dummy, promo aktif contoh di DB live).
- Mengubah `public/assets/images/qris-nikahiya.jpg` di disk repo, mengubah repo `heycahya/wedding-invitation` (`invitation-templates/01-azure-modern`), mengubah domain/DNS `nikahiya.my.id`, atau menambahkan tautan/penyebutan Clicky.
- Menambah dependency berbayar atau library berat (pakai CSV UTF-8 BOM pure-TS untuk ekspor, tanpa `xlsx`/`puppeteer`).
- **`git commit` dan `git push` tanpa perintah eksplisit dari Cahya.**

---

## 2. Spesifikasi Teknis Low-Level

### 2.1 Reuse Artefak Slice 2, 3, dan 4 (Wajib Dipakai, Jangan Dibuat Ulang)

| Modul Existing | Simbol yang Wajib Direuse |
| :--- | :--- |
| `src/middleware.ts` & `src/lib/auth/admin.ts` | Proteksi route SSR `/admin/:path*`, `getAuthenticatedAdmin`, `requireAdminUser`, `ADMIN_LOGIN_PATH`, `ADMIN_HOME_PATH` |
| `src/app/admin/login/actions.ts` | `signOutAdmin` |
| `supabase/migrations/0003_functions_and_views.sql` | RPC `verify_order_payment`, `reactivate_cancelled_order`, `create_order_atomic`, `cancel_expired_orders` |
| `src/types/domain.ts` | `ORDER_STATUSES`, `ORDER_STATUS_LABELS`, `PAYMENT_STATUSES`, `PAYMENT_STATUS_LABELS`, `TESTIMONIAL_STATUSES`, `TESTIMONIAL_STATUS_LABELS`, `canTransitionOrderStatus` |
| `src/lib/domain/pricing.ts` | `formatRupiah`, `normalizePromoCode`, `isPromoCurrentlyActive`, `calculatePromoDiscount` |
| `src/lib/domain/order.ts` | `checkoutInputSchema`, `normalizeWhatsAppNumber`, `calculateInvitationActiveUntil`, `isValidOrderCode` |
| `src/lib/domain/invoice.ts` | `formatInvoiceDate`, `buildTrackingPath`, `buildInvoicePdfPath` |
| `src/lib/domain/initials.ts` | `getInitials` |
| `src/lib/supabase/storage.ts` | `STORAGE_BUCKETS`, `PAYMENT_PROOF_SIGNED_URL_TTL_SECONDS`, `createPaymentProofSignedUrl`, `hasValidPaymentProofMagicBytes`, `sanitizeFileName` |
| `src/lib/services/orders.ts` | `cancelExpiredOrdersSafely`, `createOrderFromCheckout` |
| `src/lib/services/landing.ts` | `DEFAULT_LANDING_COPY`, `buildDefaultFaqItems`, `parseFaqItems`, `parseLandingCopy`, `resolveActiveCampaign` |
| `src/lib/services/settings.ts` | `getPublicSiteSettings` |

---

### 2.2 Peta Direktori Baru / Diubah di Slice 5

```text
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── page.tsx                              # DIHAPUS (dipindah ke (dashboard)/page.tsx)
│   │   │   ├── login/...                             # TETAP UTUH dari Slice 2 (jangan disentuh)
│   │   │   └── (dashboard)/
│   │   │       ├── layout.tsx                        # requireAdminUser() + AdminShell (sidebar 240px / drawer mobile 360px)
│   │   │       ├── page.tsx                          # 1. Ringkasan
│   │   │       ├── order/page.tsx                    # 2. Order (+ detail drawer/modal, ubah status, order manual WA, aktifkan ulang)
│   │   │       ├── pembayaran/page.tsx               # 3. Pembayaran (antrean Bukti Diunggah + signed URL + Setujui/Tolak)
│   │   │       ├── produk/page.tsx                   # 4. Produk (CRUD template + upload cover template-covers)
│   │   │       ├── promo/page.tsx                    # 5. Promo / Campaign (CRUD + toggle campaign aktif)
│   │   │       ├── pelanggan/page.tsx                # 6. Pelanggan (cari, filter, riwayat order, ekspor segmen CSV)
│   │   │       ├── invoice/page.tsx                  # 7. Invoice (daftar, lihat/unduh PDF, salin link)
│   │   │       ├── keuangan/page.tsx                 # 8. Keuangan (harian/mingguan/bulanan + ekspor CSV)
│   │   │       ├── testimoni/page.tsx                # 9. Testimoni (moderasi + urutan + hapus, read-only isi)
│   │   │       ├── konten/page.tsx                   # 10. Konten & Harga (harga_normal, teks_faq, teks_landing)
│   │   │       └── pengaturan/page.tsx               # 11. Pengaturan (WA, upload QRIS, kontak footer, ganti sandi admin)
│   │   └── api/
│   │       └── admin/
│   │           ├── orders/
│   │           │   ├── route.ts                      # GET list+search+filter, POST order manual WA
│   │           │   └── [id]/route.ts                 # GET detail, PATCH status/catatan/link final/aktifkan ulang
│   │           ├── payments/
│   │           │   ├── route.ts                      # GET antrean & riwayat + signed URL bukti bayar
│   │           │   └── [id]/verify/route.ts          # POST verify_order_payment (terverifikasi / ditolak)
│   │           ├── templates/
│   │           │   ├── route.ts                      # GET list + rating terhitung, POST tambah produk
│   │           │   └── [id]/route.ts                 # PATCH edit/aktif/nonaktif/urutan
│   │           ├── promos/
│   │           │   ├── route.ts                      # GET list, POST buat campaign
│   │           │   └── [id]/route.ts                 # PATCH edit/aktif/nonaktif (sinkron campaign_aktif_id), DELETE nonaktif
│   │           ├── customers/route.ts                # GET list + riwayat + filter segmen
│   │           ├── invoices/route.ts                 # GET list invoice
│   │           ├── finance/route.ts                  # GET rekap harian/mingguan/bulanan (terverifikasi saja)
│   │           ├── testimonials/
│   │           │   ├── route.ts                      # GET list + pending count + detail order asal
│   │           │   └── [id]/route.ts                 # PATCH status_moderasi / urutan_tampil, DELETE permanen
│   │           ├── settings/
│   │           │   ├── content/route.ts              # GET/PATCH harga_normal, teks_faq, teks_landing
│   │           │   └── site/route.ts                 # GET/PATCH nomor_whatsapp_order, qris_image_url, petunjuk_pembayaran, kontak_footer
│   │           ├── uploads/route.ts                  # POST upload cover (template-covers) atau QRIS (site-assets)
│   │           └── export/route.ts                   # GET ?type=orders|customers|finance&... -> CSV UTF-8 BOM
│   ├── components/
│   │   └── admin/
│   │       ├── AdminShell.tsx                        # "use client" — sidebar 240px desktop, top bar + drawer mobile 360px, badge antrean, Keluar
│   │       ├── AdminStatusBadge.tsx                  # Pill warna semantik konsisten design.md
│   │       ├── OrdersManager.tsx                     # "use client" — tabel/stacked cards, search/filter, detail, status, order manual WA, quick actions
│   │       ├── PaymentsManager.tsx                   # "use client" — antrean Bukti Diunggah, preview ukuran penuh signed URL, Setujui/Tolak
│   │       ├── ProductsManager.tsx                   # "use client" — CRUD theme + upload cover + urutan
│   │       ├── PromosManager.tsx                     # "use client" — CRUD campaign + toggle storefront aktif
│   │       ├── CustomersManager.tsx                  # "use client" — cari/filter + riwayat + tombol ekspor segmen CSV
│   │       ├── InvoicesManager.tsx                   # "use client" — daftar + Unduh PDF + salin link + link order
│   │       ├── FinanceManager.tsx                    # "use client" — filter harian/mingguan/bulanan + daftar penyusun + ekspor CSV
│   │       ├── TestimonialsManager.tsx               # "use client" — antrean moderasi, 2 catatan aturan wajib, aksi Setujui/Tolak/Sembunyikan/Tampilkan Lagi/Urutan/Hapus
│   │       ├── ContentPriceManager.tsx               # "use client" — editor harga global, teks_landing, 5 FAQ
│   │       ├── SiteSettingsManager.tsx               # "use client" — nomor WA, QRIS upload, petunjuk bayar, kontak footer, ganti kata sandi admin
│   │       └── __tests__/
│   │           ├── AdminShell.test.tsx
│   │           ├── OrdersManager.test.tsx
│   │           ├── PaymentsManager.test.tsx
│   │           ├── TestimonialsManager.test.tsx
│   │           └── ContentPriceManager.test.tsx
│   └── lib/
│       ├── domain/
│       │   ├── csv.ts                                # Pure helper CSV UTF-8 BOM + formula-injection escape
│       │   └── admin-validation.ts                   # Schema Zod untuk template, promo, status order, moderasi, content & site settings
│       └── services/
│           ├── admin-dashboard.ts                    # "server-only" — queries Ringkasan, Order, Pembayaran, Produk, Promo, Pelanggan, Invoice, Keuangan, Testimoni
│           └── __tests__/
│               ├── admin-csv.test.ts
│               └── admin-guards.test.ts
```

---

### 2.3 Spesifikasi Detail 11 Menu Dashboard (PRD Sec 6.2 & `copy.md`)

Seluruh menu memakai **`AdminShell`** (`sidebar #F6EDD9`, konten `#FAF5EA`, hairline `#DDD0B8`), menampilkan badge jumlah antrean `Menunggu Verifikasi Pembayaran` dan `Menunggu Persetujuan Testimoni` di navigasi. Di layar `< 1024px` (`360px`), sidebar menjadi **drawer tombol menu `44×44px`**, dan seluruh tabel data otomatis berubah menjadi **stacked cards**.

#### 1. Ringkasan (`/admin`)
- Jalankan `cancelExpiredOrdersSafely()` terlebih dahulu agar hitungan selalu akurat.
- Kartu statistik (klik lompat ke menu terkait dengan query filter terpasang, **tanpa** pengubahan data di halaman ini):
  - **Order Baru** → `/admin/order?status=baru`
  - **Order Dikerjakan** → `/admin/order?status=dikerjakan`
  - **Order Selesai** → `/admin/order?status=selesai`
  - **Menunggu Verifikasi Pembayaran** → `/admin/pembayaran?status=menunggu`
  - **Testimoni Menunggu Persetujuan** → `/admin/testimoni?status=menunggu_persetujuan`
  - **Pemasukan Terverifikasi Hari Ini** & **Bulan Ini** (`Asia/Jakarta`, **hanya** dari `payments.status_verifikasi = 'terverifikasi'` & `orders.status_order <> 'batal'`, `BR-14`) → `/admin/keuangan`
- Kartu **Campaign Aktif** (hanya tampil detail jika `campaign_aktif_id` valid & aktif, lengkap sisa kuota; bila tidak aktif tampil `"Tidak ada campaign aktif."`).
- Tabel / list ringkas **Order Terbaru** (maks 5–10 baris terakhir, klik menuju `/admin/order?detail=<id>`).

#### 2. Order (`/admin/order`)
- **Pencarian & filter (`F-12`):** cari `nama pelanggan`, `nomor WhatsApp`, `kode_order`, `nomor_invoice`; filter `status_order` (`Semua`, `Baru`, `Dikerjakan`, `Revisi`, `Selesai`, `Batal`) dan `status_pembayaran` (`Semua`, `Menunggu Pembayaran`, `Bukti Diunggah`, `Lunas / Terverifikasi`, `Bukti Ditolak`).
- **Kolom / stacked card:** `Kode Order`, `Nama Pelanggan`, `Nomor WhatsApp`, `Theme`, `Tanggal Acara`, `Total Bayar`, `Status Order`, `Status Pembayaran`, `Batas Bayar`, `Tanggal Dibuat`.
- **Aksi cepat (`F-33`):** buka chat WhatsApp pelanggan (`https://wa.me/<normalized>`), buka link tracking / invoice (`/order/[kode]?token=...`), salin `Kode Order`.
- **Panel Detail Order:**
  - Ubah `status_order` (hanya pilihan valid dari `canTransitionOrderStatus()`, mis. `Dikerjakan`/`Revisi`/`Selesai` **dikunci** bila `status_pembayaran !== 'lunas_terverifikasi'`; tulis `order_status_logs` dengan `diubah_oleh: 'admin'`).
  - Batalkan order manual (jika `promo_code_id` terisi dan status sebelumnya bukan `batal`, kembalikan `kuota_terpakai` dengan `GREATEST(0, kuota_terpakai - 1)`).
  - **Aktifkan Kembali Order Batal** → panggil RPC `reactivate_cancelled_order(order_id, catatan_admin)`.
  - Simpan **`catatan_admin`**, **`link_undangan_final`** (validasi URL `http/https`), dan tombol **Nonaktifkan Link Undangan** (`link_nonaktif_pada = now()`).
  - Tampilkan riwayat `order_status_logs`.
- **Tambah Order Manual (`F-24`):** modal/form untuk jalur konsultasi WhatsApp (kolom sama dengan checkout Langkah 1), memanggil `createOrderFromCheckout(input, "manual_whatsapp")`.
- **Ekspor CSV (`F-13`):** unduh daftar order terfilter.

#### 3. Pembayaran (`/admin/pembayaran`)
- **Tab / filter:** `Bukti Diunggah` (`menunggu`, default), `Terverifikasi`, `Ditolak`, `Semua`.
- **Isi tiap item:** `Kode Order`, `Nama Pelanggan`, `Nominal` (`tabular-nums`, dibandingkan dengan `Total Bayar` order agar admin mudah mencocokkan!), waktu unggah, `Status Pembayaran`, dan preview **Bukti Bayar** lewat **signed URL privat `10 menit`** (dukung tampilan gambar & tautan buka PDF ukuran penuh).
- **Aksi:**
  - **Verifikasi / Lunas** (input catatan opsional + konfirmasi) → RPC `verify_order_payment(payment_id, 'terverifikasi', catatan_admin)`.
  - **Tolak Bukti** (catatan alasan opsional) → RPC `verify_order_payment(payment_id, 'ditolak', catatan_admin)` (pesan sistem untuk pelanggan sesuai `copy.md:409`: `"Bukti bayar ditolak. Pelanggan diminta upload ulang, atau hubungi admin via WhatsApp."`).

#### 4. Produk (`/admin/produk`)
- Daftar template dari `templates` + join `template_ratings_public` (rating tampil read-only sebagai hasil agregasi testimoni `Disetujui`, **tanpa** input rating manual `F-28`).
- Kolom: `Cover`, `Nama Theme`, `Slug`, `Harga` (read-only dari `site_settings.harga_normal`, `BR-01`), `Badge` (opsional), `Link Demo`, `Status Aktif`, `Urutan Tampil`, `Rating`.
- Aksi: **Tambah Produk**, **Edit** (`nama`, `slug`, `deskripsi`, `link_demo` `http/https`, `badge`, `fitur`, `urutan_tampil`, upload cover ke bucket `template-covers` `<= 2 MB`), **Aktifkan / Nonaktifkan** (produk nonaktif otomatis hilang dari katalog publik).

#### 5. Promo / Campaign (`/admin/promo`)
- Default **kosong** (`BR-02`), tanpa seed contoh.
- Kolom: `Nama Campaign`, `Kode Promo` (opsional — kosong berarti diskon otomatis storefront jika dijadikan campaign aktif), `Jenis Potongan` (`Nominal` / `Persen`), `Nilai Potongan`, `Periode` (`berlaku_dari` s.d. `berlaku_sampai`), `Kuota` (`kuota_terpakai / kuota` atau `Tanpa batas`), `Status Aktif`.
- Aksi: **Buat Campaign**, **Edit**, **Aktifkan / Nonaktifkan** (sinkronisasi `site_settings.campaign_aktif_id` saat admin menandai campaign sebagai **Campaign Aktif di Storefront**; saat dinonaktifkan, reset `campaign_aktif_id = null` bila ID-nya sama).
- Hapus hanya diperbolehkan bila belum dipakai order mana pun (atau nonaktifkan saja).

#### 6. Pelanggan (`/admin/pelanggan`)
- Daftar pelanggan dari `customers` yang diagregasi dengan `orders` (`nama`, `nomor_whatsapp`, `email`, `theme` terakhir/daftar theme, `status pembelian`, `jumlah order`, `tanggal order terakhir`).
- Pencarian nama / WhatsApp / email; filter per `theme` dan segmen status pembelian (`Semua`, `Sudah Lunas`, `Belum Bayar`) untuk persiapan broadcast manual WA (`F-21`, `F-25`).
- Aksi: **Lihat Riwayat Order** satu pelanggan & **Ekspor CSV** sesuai segmen aktif. Tidak ada pengiriman broadcast dari dalam dashboard (`BR-15`).

#### 7. Invoice (`/admin/invoice`)
- Daftar dari `invoices` + join `orders` (`nomor_invoice`, `kode_order`, `nama_pelanggan`, `template`, `harga`, `potongan_promo`, `total_bayar`, `status_bayar`, `dibuat_pada`).
- Aksi: **Lihat / Unduh PDF** (`/api/orders/[kode]/invoice.pdf?token=[tracking_token]`), **Salin Link Invoice** (untuk dikirim manual via WA), dan **Lihat Order**. Nomor & nominal invoice bersifat read-only / immutable (`BR-13`).

#### 8. Keuangan (`/admin/keuangan`)
- **Sumber tunggal (`BR-14`):** hanya baris `payments` dengan `status_verifikasi = 'terverifikasi'` yang order-nya tidak berstatus `batal`. Pembayaran `menunggu`, `ditolak`, atau order `batal` **dilarang** masuk perhitungan.
- Filter periode: **Harian**, **Mingguan**, **Bulanan** (zona waktu `Asia/Jakarta`).
- Kartu ringkas: **Total Pemasukan**, **Jumlah Transaksi**.
- Tabel / stacked cards **Rekap per Periode** (klik baris membuka / memfilter pembayaran penyusunnya) + daftar **Pembayaran Terverifikasi Penyusun** (link ke order & invoice terkait) + tombol **Ekspor CSV**.

#### 9. Testimoni (`/admin/testimoni`)
- **Dua catatan aturan wajib tampil jelas di atas daftar (`copy.md:434-437`):**
  - *"Admin tidak bisa mengedit rating atau teks ulasan pelanggan. Pilihannya cuma menyetujui apa adanya, menolak, atau menyembunyikan."*
  - *"Admin tidak bisa membuat testimoni manual. Semua testimoni harus datang dari pelanggan yang ordernya sudah Selesai."*
- Tab / filter status moderasi (dengan penanda jumlah `Menunggu Persetujuan`): `Menunggu Persetujuan`, `Disetujui`, `Ditolak`, `Disembunyikan`, `Semua`.
- Isi tiap item: avatar inisial (`getInitials`), `rating` (bintang read-only), `ulasan` (read-only), `nama_tampilan` (read-only), `nama pelanggan`, `kode_order`, `theme`, `tanggal order selesai`, `urutan_tampil`.
- Aksi (`F-27`): **Setujui**, **Tolak**, **Sembunyikan**, **Tampilkan Lagi**, **Atur Urutan** (naik/turun atau angka integer), **Hapus** (konfirmasi), **Lihat Order**.
- **DILARANG** menyediakan tombol "Tambah Testimoni" atau input edit `rating`/`ulasan`/`nama_tampilan`.

#### 10. Konten & Harga (`/admin/konten`)
- Editor terhubung ke `site_settings` (`F-10`, `F-29`, `F-32`):
  - **Harga Global (`harga_normal`)** — integer `>= 0` (default `219000`); catatan bahwa perubahan hanya berlaku untuk order berikutnya (invoice lama tidak berubah, `BR-01`).
  - **Teks Dasar Landing Page (`teks_landing`)** — `heroBadge`, `heroTitle`, `heroSubtitle`, `trustStrip`, `introText`, `ctaEndTitle`, `ctaEndSubtitle`.
  - **FAQ (`teks_faq`)** — 5 pasangan `{ pertanyaan, jawaban }`.
  - Ringkasan status **Campaign Aktif** (read-only dengan tautan ke `/admin/promo`).
- Tombol **Simpan Perubahan** (`PATCH /api/admin/settings/content`) + tautan **Pratinjau Landing Page** (`/` di tab baru).

#### 11. Pengaturan (`/admin/pengaturan`)
- **Nomor WhatsApp Konsultasi / Order (`nomor_whatsapp_order`)** — validasi format `628...` (`normalizeWhatsAppNumber`).
- **File QRIS (`qris_image_url`)** — preview gambar QRIS saat ini (`object-contain`), tombol **Ganti File QRIS** (upload ke bucket `site-assets`, `<= 2 MB`, JPEG/PNG/WEBP + magic bytes) + **`petunjuk_pembayaran`**. *(Tidak mengubah file `public/assets/images/qris-nikahiya.jpg` di disk repo.)*
- **Kontak Footer (`kontak_footer`)** — `whatsapp`, `gmail`, `instagram`, `facebook` (`label`, `url` `http/https`), `threads`.
- **Akun Admin — Ganti Kata Sandi** — form password baru + konfirmasi (`min 8` karakter) memakai `supabase.auth.updateUser({ password })` (client session admin yang sedang login).
- **Security Note:** Jangan pernah menyimpan secret/API key/token ke tabel `site_settings` (karena public read RLS `USING (true)`).

---

### 2.4 Guard Keamanan Wajib (`/api/admin/**` & Ekspor CSV)

1. **Double Auth Guard:**
   - Middleware SSR melindungi `/admin/:path*`.
   - **Setiap** route handler `/api/admin/**` wajib memanggil `getAuthenticatedAdmin()` dan langsung return `401` `{ ok: false, error: "Akses ditolak" }` bila `null` (juga jangan bocorkan apakah user login tetapi bukan admin).
2. **File Upload Admin (`/api/admin/uploads`):**
   - Parameter `bucket` hanya menerima whitelist `"template-covers"` atau `"site-assets"` (tidak pernah `"payment-proofs"`!).
   - Validasi ukuran `<= 2 MB`, MIME (`image/jpeg|image/png|image/webp`, plus `image/avif` khusus `template-covers`), dan **magic bytes**!
3. **CSV Safe Export (`src/lib/domain/csv.ts`):**
   - Awali output dengan UTF-8 BOM `\uFEFF`.
   - Escape quote `"` menjadi `""`, bungkus field dengan `"..."`.
   - **Anti formula injection:** jika nilai string (setelah trim awal opsional) diawali `=`, `+`, `-`, `@`, `\t`, atau `\r`, awali dengan apostrof `'`.
   - Header `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="..."`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
4. **URL Safety:**
   - Validasi `link_demo`, `link_undangan_final`, dan `kontak_footer.facebook.url` hanya mengizinkan protokol `http:` atau `https:` (tolak `javascript:` / `data:`).
5. **Private Payment Proof Access:**
   - Bukti bayar hanya dikembalikan dalam bentuk **signed URL** sementara (`600` detik) setelah admin terautentikasi.

---

## 3. Acceptance Criteria (Definisi Selesai)

Slice 5 dinyatakan **LOLOS** apabila seluruh poin berikut terpenuhi:

- [ ] **AC-01 (Build, Typecheck, Lint & Test):** `typecheck`, `lint`, `vitest run`, dan `next build` semuanya lulus (`exit 0`) tanpa error baru; seluruh test Slice 1–4 tetap lulus ditambah unit/component test baru Slice 5.
- [ ] **AC-02 (Auth & Double Guard `/admin` + `/api/admin/**`):** Login & guard Slice 2 (`middleware.ts`, `admin.ts`, `/admin/login`) tetap utuh dan tidak dibangun ulang. Tanpa sesi admin, seluruh `/admin/**` redirect `307` ke `/admin/login` dan seluruh `/api/admin/**` (termasuk `export`, `uploads`, `verify`, `testimonials`) mengembalikan HTTP `401`.
- [ ] **AC-03 (11 Menu Lengkap & Urutan Resmi):** Sidebar / drawer menampilkan tepat **11 menu** urut persis PRD 6.2 (`Ringkasan`, `Order`, `Pembayaran`, `Produk`, `Promo / Campaign`, `Pelanggan`, `Invoice`, `Keuangan`, `Testimoni`, `Konten & Harga`, `Pengaturan`) dengan badge antrean pembayaran & testimoni menunggu. Stub lama `src/app/admin/page.tsx` sudah dihapus (diganti `(dashboard)/page.tsx`).
- [ ] **AC-04 (Order & Verifikasi Pembayaran QRIS Atomik):** Admin dapat mencari/memfilter order, menambah order manual WA (`manual_whatsapp`), mengubah status order sesuai `canTransitionOrderStatus()`, mengaktifkan ulang order batal lewat RPC `reactivate_cancelled_order`, dan menyetujui/menolak bukti bayar via signed URL privat + RPC `verify_order_payment` (tidak bisa re-verifikasi pembayaran `terverifikasi` atau order `batal`).
- [ ] **AC-05 (Produk, Promo/Campaign & Harga Global):** CRUD Produk (upload cover ke `template-covers`, rating read-only terhitung dari testimoni disetujui), CRUD Promo/Campaign (default kosong, sinkron dengan `site_settings.campaign_aktif_id`), dan editor `Konten & Harga` (`harga_normal`, `teks_faq`, `teks_landing`). Mengubah harga tidak memodifikasi invoice order lama (`BR-01`).
- [ ] **AC-06 (Pelanggan, Invoice, Keuangan & Ekspor CSV):** Database pelanggan + filter segmen WA + riwayat order, daftar invoice read-only + unduh PDF + salin link, rekap keuangan `harian`/`mingguan`/`bulanan` **hanya** dari `payments.status_verifikasi = 'terverifikasi'` & order non-batal (`BR-14`), dan ekspor CSV UTF-8 BOM anti formula-injection bekerja.
- [ ] **AC-07 (Moderasi Testimoni Sesuai `BR-18` & `BR-19`):** Tersedia aksi `Setujui`, `Tolak`, `Sembunyikan`, `Tampilkan Lagi`, `Atur Urutan`, `Hapus`, `Lihat Order` beserta 2 catatan aturan wajib `copy.md:434-437`. Tidak ada fitur edit rating/ulasan maupun buat testimoni manual di UI maupun API.
- [ ] **AC-08 (Pengaturan Site & Akun):** Editor `nomor_whatsapp_order`, upload QRIS pengganti ke `site-assets` (`<= 2 MB`, magic bytes), `petunjuk_pembayaran`, `kontak_footer`, dan ganti kata sandi admin via `supabase.auth.updateUser`. Tidak ada secret disimpan di `site_settings`.
- [ ] **AC-09 (Mobile-First `360px` & Desktop `1280px`):** Pada `360×800`, drawer navigasi `44×44px` berfungsi, tabel berubah menjadi stacked cards, tidak ada horizontal overflow (`scrollWidth <= innerWidth`), touch target `>= 44px`, input mobile `>= 16px`, palet warna konsisten `design.md`, `0` console error / JS exception.
- [ ] **AC-10 (Guardrails & Anti-Leak):** `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY`, tidak ada dummy data di DB live, tidak ada Clicky/rekening/payment gateway/DP/cicilan/broadcast otomatis, file `public/assets/images/qris-nikahiya.jpg` (`147401` byte, SHA-256 `ff2d91a1...`) & repo `heycahya/wedding-invitation` & domain/DNS `nikahiya.my.id` tidak tersentuh, dan tidak ada `git commit`/`git push` otomatis.

---

## 4. Panduan Pengujian untuk Model C (Tester)

1. Jalankan static checks & build: `typecheck`, `lint`, `vitest run` (seluruh test Slice 1–4 + unit/component test Slice 5), dan `next build`.
2. Uji keamanan & auth guard (tanpa login):
   - Semua 11 route `/admin`, `/admin/order`, `/admin/pembayaran`, `/admin/produk`, `/admin/promo`, `/admin/pelanggan`, `/admin/invoice`, `/admin/keuangan`, `/admin/testimoni`, `/admin/konten`, `/admin/pengaturan` → redirect `307` ke `/admin/login`.
   - Semua endpoint `/api/admin/**` (`orders`, `payments`, `templates`, `promos`, `customers`, `invoices`, `finance`, `testimonials`, `settings/content`, `settings/site`, `uploads`, `export`) → HTTP `401`.
3. Uji unit logic & security:
   - `admin-csv.test.ts`: UTF-8 BOM, quoting koma/kutip, dan prefix `'` untuk sel berawalan `=`, `+`, `-`, `@`, `\t`, `\r`.
   - `admin-guards.test.ts`: menolak `bucket = 'payment-proofs'` di `/api/admin/uploads`, menolak URL `javascript:`, menolak edit rating/ulasan & insert manual di `/api/admin/testimonials`, memverifikasi `finance` hanya menjumlahkan `terverifikasi` non-batal.
   - Component tests: `AdminShell` (11 menu urut), `OrdersManager`, `PaymentsManager`, `TestimonialsManager` (tanpa tombol edit/tambah + 2 catatan aturan wajib), `ContentPriceManager`.
4. Uji live Chrome `360×800` & `1280×800` pada `/admin/login` (dan jika Cahya menyediakan sesi uji admin atau lewat mock test, verifikasi drawer `360px` & stacked cards pada 11 menu) — pastikan `0` overflow & `0` console error.
5. Audit guardrails: `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY`, DB live bersih (`0` order/testimoni/promo dummy), `qris-nikahiya.jpg` & `invitation-templates` utuh, tidak ada `git commit`/`git push`.
6. Tulis test report di `.agents/reports/005-slice-5-test-report.md` beserta pesan update untuk Mamat.
