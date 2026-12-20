# Issue 003 — [Fase 1 / Slice 3] Landing Page & Katalog Template (Supabase-Backed, Mobile-First 360px)

- **Fase:** Fase 1 — MVP (`Slice 3 dari 5`)
- **Repo:** `heycahya/nikahiya` (branch `main`)
- **Labels:** `fase-1`, `slice-3`
- **Peran Eksekutor:** Model B (Builder) → diverifikasi Model C (Tester) → perbaikan bug (jika ada) oleh Model D (Fixer)
- **Prasyarat:** Issue #1 (Slice 1, `75e777b`) & Issue #2 (Slice 2, `6b5f9c0`, migrasi `0001..0004` ter-apply di Supabase `ukkvvalsvliebxptcdwu`) selesai
- **Sumber Acuan Tunggal:**
  - `.agents/docs/prd.md` (`v1.0 Final` — khususnya Section 2.1, 2.2, 5.2, 5.3, 6 F-01..F-05/F-15/F-28/F-29, Section 6.1, Section 7 NFR-01/02/04/07/08, Section 12)
  - `.agents/docs/copy.md` (`v1.0 Final` — seluruh copy Hero Opsi 2, Penjelasan Singkat, Kenapa Nikahiya, Produk, Harga & Campaign, Cara Order, Testimoni, FAQ, CTA Akhir, Pesan WA)
  - `.agents/docs/design.md` (`v1.0` — Surface Rhythm, Color Palette, Typography Scale `360px` → `1280px`, Section 5, 6, 7B, 7C, 8, 9)
  - `AGENTS.md`

---

## 1. Tujuan Slice 3

Mengganti placeholder `src/app/page.tsx` dari Slice 1 menjadi **Landing Page + Katalog Template produksi penuh Nikahiya.id** yang terhubung langsung ke data **Supabase Slice 2** (`templates`, `site_settings`, `template_ratings_public`, `approved_testimonials_public`, dan campaign aktif jika ada), mengikuti seluruh copy final `copy.md`, visual editorial `design.md`, dan desain mobile-first `360px`.

### In Scope (Wajib Dikerjakan di Slice 3)
1. **Data Fetching Layer (Server-Side dari Supabase Slice 2):**
   - Memperluas service server untuk membaca data Landing Page secara terpadu & aman dari Supabase:
     - Daftar template aktif + agregasi rating dari `templates` + `template_ratings_public` (`src/lib/services/templates.ts` dari Slice 2).
     - Harga global (`site_settings.harga_normal`), nomor WhatsApp (`site_settings.nomor_whatsapp_order`), teks FAQ (`site_settings.teks_faq`), teks dasar landing (`site_settings.teks_landing`), dan lookup campaign aktif (`site_settings.campaign_aktif_id` → validasi `promo_codes` di server melalui `createAdminClient()` hanya jika `campaign_aktif_id` terisi, `status_aktif = true`, dalam periode berlaku, dan kuota belum habis).
     - Testimoni publik terpublikasi dari view `approved_testimonials_public` (hanya `status_moderasi = 'disetujui'`, bebas PII).
   - Konfigurasi `images.remotePatterns` di `next.config.ts` agar gambar cover dari Supabase Storage (`https://*.supabase.co/storage/v1/object/public/**`) dapat dirender `next/image` tanpa error saat produk baru ditambah dari dashboard nanti.
2. **Seluruh Section Landing Page di `src/app/page.tsx`** (bersama `Navbar` & `Footer` dari Slice 1 di `RootLayout`):
   - **Hero Opsi 2** (`#beranda`) lengkap dengan Badge, Headline, Sub-header, 2 CTA (`Lihat Tema` & `Konsultasi WA`), Trust Strip 5 fakta layanan, dan **1 Mockup HP `390×844`** menampilkan cover theme pertama **Azure Modern** (`Anin & Raka`, terbuka dengan nama tamu di sampul).
   - **Penjelasan Singkat** (1 paragraf editorial `max-width: 720px`).
   - **Kenapa Nikahiya** (4 poin bernomor `01`–`04` urut persis `copy.md`, harga pada poin 4 dinamis mengikuti `site_settings.harga_normal`).
   - **Produk / Katalog + Harga Resmi** (`#produk`): grid standar (`1` kolom `360px`, `2` kolom tablet, `3` kolom desktop), menampilkan maksimal **9 produk pertama** + tombol **`Show More`** yang **hanya muncul bila jumlah produk aktif `> 9`**, kartu produk (`ProductCard`) dengan urutan elemen persis PRD 5.2 (`Cover` → `Badge` kondisional → `Disc` kondisional → `Rating` kondisional → `Nama theme` → `Harga` dinamis → `Preview` tab baru + `Beli` ke `/checkout?theme=<slug>`), plus teks keterangan harga resmi `copy.md`.
   - **Cara Order** (`#cara-order`): 4 langkah bernomor urut persis `copy.md` + catatan & tombol `Konsultasi WA`.
   - **Testimoni (`Kata Mereka`)**: berada sebelum FAQ; **disembunyikan sepenuhnya (tidak dirender sama sekali di DOM)** jika jumlah testimoni `Disetujui` = `0`; jika `>= 1`, tampil card (avatar inisial, nama tampilan, rating bintang `1–5`, ulasan maks `300` char, nama theme).
   - **FAQ** (`#faq`): 5 pertanyaan resmi sebagai accordion aksesibel (`button` full-width `>= 44px`, `aria-expanded`, `aria-controls`).
   - **CTA Akhir**: blok Terracotta `#A3381E` (`Siap Disambut Sebelum Datang?`, tombol `Beli Sekarang` → `#produk` dan `Konsultasi WA`).
3. **Unit & Component Tests (`Vitest` + Testing Library):**
   - Menguji conditional rendering (`badge`, `disc`, `rating`, tombol `Show More` untuk `<= 9` vs `> 9` produk, section Testimoni hidden saat `0` & tampil saat `>= 1`), interaksi FAQ accordion, href `Preview` (`target="_blank" rel="noopener noreferrer"`) & `Beli` (`/checkout?theme=...`), serta format harga dinamis dari Supabase.
4. **Pembaruan `README.md`** untuk mencatat status Slice 3 dan struktur komponen landing/katalog.

### Out of Scope (DILARANG Dikerjakan di Slice 3)
- Halaman & API **Checkout 3 langkah (`/checkout`)**, halaman pembayaran QRIS, halaman tracking (`/order/[kode]`), invoice PDF, dan form isi testimoni pelanggan *(masuk Slice 4 — tombol `Beli` cukup mengarah ke `/checkout?theme=<slug>`)*.
- **Halaman detail produk** (`/produk/[slug]` atau modal detail tengah) — **dilarang keras oleh PRD Section 5.2 & 12 poin 11**.
- **Section `Harga` terpisah** atau menu `Harga`/`Katalog` di Navbar — **dilarang oleh `copy.md`** (harga sudah menyatu di card produk, keterangan harga katalog, poin 4 Kenapa Nikahiya, dan FAQ #5).
- 11 menu Dashboard Admin `/admin/*` *(masuk Slice 5)*.
- Pembuatan data dummy / seed testimoni / seed promo aktif / angka pencapaian karangan (`"100+ pasangan"`, dll.).
- Penambahan payment gateway, transfer bank/rekening, DP/cicilan, atau penyebutan/tautan Clicky.
- Perubahan apa pun pada repo `heycahya/wedding-invitation` (`invitation-templates/01-azure-modern`) atau pengaturan domain/DNS `nikahiya.my.id`.
- **`git commit` dan `git push` dilarang dilakukan tanpa perintah eksplisit dari Cahya.**

---

## 2. Spesifikasi Teknis Low-Level

### 2.1 Struktur File Target & Konfigurasi Next.js

1. **`next.config.ts`:**
   - Tambahkan `images.remotePatterns` untuk mengizinkan host Supabase Storage publik:
     ```ts
     images: {
       formats: ["image/avif", "image/webp"],
       remotePatterns: [
         {
           protocol: "https",
           hostname: "*.supabase.co",
           pathname: "/storage/v1/object/public/**",
         },
       ],
     }
     ```
2. **Peta Direktori Baru / Diubah di Slice 3:**
   ```text
   ├── src/
   │   ├── app/
   │   │   └── page.tsx                          # Server Component Landing Page + Katalog (mengganti placeholder Slice 1)
   │   ├── lib/
   │   │   └── services/
   │   │       ├── landing.ts                    # Loader terpadu server-side: settings, active campaign, templates+rating, approved testimonials
   │   │       └── __tests__/
   │   │           └── landing.test.ts           # Unit test transformasi & aturan tampil campaign/harga/testimoni
   │   └── components/
   │       └── landing/
   │           ├── HeroSection.tsx               # Hero Opsi 2 + PhoneMockupFrame (390:844 Azure Modern) + Trust strip
   │           ├── IntroSection.tsx              # Penjelasan Singkat (max-w-[720px])
   │           ├── WhyNikahiyaSection.tsx        # 4 feature-card (#EFE3CA) bernomor 01–04 monospace
   │           ├── CatalogSection.tsx            # Section Produk + harga resmi + CatalogGrid (Client)
   │           ├── CatalogGrid.tsx               # "use client" — grid 9 item awal + Show More kondisional (> 9)
   │           ├── ProductCard.tsx               # Card produk urutan wajib 7 elemen (tanpa halaman detail)
   │           ├── HowToOrderSection.tsx         # 4 langkah Cara Order + catatan Konsultasi WA
   │           ├── TestimonialsSection.tsx       # Kata Mereka — return null bila 0 testimoni Disetujui
   │           ├── FaqSection.tsx                # "use client" — accordion 5 pertanyaan aksesibel
   │           ├── FinalCtaSection.tsx           # CTA Akhir blok Terracotta (#A3381E)
   │           └── __tests__/
   │               ├── CatalogGrid.test.tsx      # Test <=9 vs >9 Show More, badge/disc/rating kondisional, Preview & Beli href
   │               ├── TestimonialsSection.test.tsx # Test hidden saat 0, tampil + avatar inisial saat >=1
   │               └── FaqSection.test.tsx       # Test 5 item & toggle accordion aria-expanded
   ```

---

### 2.2 Integrasi Data Supabase (`src/lib/services/landing.ts`)

Landing page (`src/app/page.tsx`) wajib membaca data secara dinamis dari Supabase Slice 2 (`export const dynamic = "force-dynamic";` atau `revalidate = 60` agar perubahan harga/produk/campaign/testimoni dari dashboard langsung terefleksi tanpa ubah kode — **direkomendasikan `export const dynamic = "force-dynamic";`** untuk MVP agar perubahan dari dashboard langsung terlihat seketika dan tidak stale di cache):

1. **Interface Output `LandingPageData`:**
   - `hargaNormal: number` — dibaca dari `site_settings` key `harga_normal` (fallback `DEFAULT_GLOBAL_PRICE_IDR = 219000` **hanya** jika query gagal / env belum ada).
   - `nomorWhatsAppOrder: string` — dibaca dari `site_settings.nomor_whatsapp_order` (fallback `"6287723143269"`).
   - `activeCampaign: ActivePublicCampaign | null`:
     - Diambil dari `site_settings.campaign_aktif_id`.
     - Jika `null` / kosong → langsung `null` (default launch).
     - Jika ada UUID → query server-side via `createAdminClient()` pada `public.promo_codes` untuk `id = campaign_aktif_id`.
     - Validasi memakai `isPromoCurrentlyActive()` dari `src/lib/domain/pricing.ts` (`status_aktif === true`, `berlaku_dari <= now <= berlaku_sampai`, `kuota === null || kuota_terpakai < kuota`). Jika tidak lolos → `null`.
     - Jika valid → hitung `potonganPromo` & `hargaSetelahDiskon` memakai `calculatePromoDiscount(hargaNormal, promo)` (NFR-10: satu sumber hitungan yang sama!) dan ekspos hanya metadata publik aman: `{ id, namaCampaign, deskripsi, jenisPotongan, nilaiPotongan, kode, hargaSetelahDiskon, labelDiskon }` (mis. `"Hemat 10%"` atau `"Hemat Rp20.000"`).
   - `templates: readonly CatalogTemplateItem[]` — dipanggil dari `getActiveCatalogTemplates()` (`src/lib/services/templates.ts`), yang mengambil `templates` (`status_aktif = true`, `ORDER BY urutan_tampil ASC`) + join map dari view `template_ratings_public`. **Dilarang keras membuat fallback dummy template** bila Supabase aktif namun daftar kosong (render state kosong jujur: `"Belum ada tema yang tersedia saat ini."`).
   - `testimonials: readonly ApprovedPublicTestimonial[]` — query `createPublicClient()` ke view `approved_testimonials_public` (`id`, `template_id`, `template_nama`, `rating`, `ulasan`, `nama_tampilan`, `urutan_tampil`, `dibuat_pada`). Jika 0 baris atau error → `[]` (**dilarang keras menyisipkan dummy testimoni**).
   - `faqItems: readonly FaqItem[]` — dibaca dari `site_settings.teks_faq` (validasi array `{ pertanyaan, jawaban }`, fallback ke 5 FAQ resmi `copy.md` bila kosong/belum terisi).
   - `landingCopy: LandingCopy` — dibaca dari `site_settings.teks_landing` (fallback ke teks resmi `copy.md` untuk field yang belum diset).

2. **Helper WhatsApp Dinamis:**
   - Gunakan `buildWhatsAppUrl(themeName?)` di `src/config/site.ts` (atau perluas opsional parameter `phoneNumber?: string`) sehingga nomor WhatsApp dari `site_settings.nomor_whatsapp_order` digunakan secara konsisten untuk seluruh tombol `Konsultasi WA` di Hero, Cara Order, dan CTA Akhir.
   - Pesan awal WA wajib persis `copy.md`:
     - Tanpa tema (Hero, Cara Order, CTA Akhir): `"Halo kak, aku mau konsultasi dulu soal undangan digital di Nikahiya.id."`
     - Dengan nama tema (jika digunakan per tema): `"Halo kak, aku mau konsultasi dulu soal tema [nama tema] di Nikahiya.id."`

---

### 2.3 Spesifikasi Detail Per Section Landing Page (Urutan Wajib PRD 6.1 & `design.md` Sec 5)

Seluruh halaman menerapkan **Surface Rhythm** dari `design.md`: `canvas` (`#F6EDD9`) → `surface-card` (`#EFE3CA`) / `surface-soft` (`#FAF5EA`) → `cta-band-terracotta` (`#A3381E`) → `surface-dark` (`#2B140E` footer), bebas putih polos `#FFFFFF` sebagai kanvas utama, tanpa drop shadow berat.

#### Band 0 — Navbar (`src/components/layout/Navbar.tsx` — sudah ada di Slice 1)
- Pertahankan utuh dari Slice 1: Logo Terracotta kiri, `Beranda` (`/#beranda`), `Produk` (`/#produk`), `Cara Order` (`/#cara-order`), `FAQ` (`/#faq`), kanan `Kontak` (`/#footer`), tinggi total `64px`, drawer mobile `44×44px` di `360px`. Jangan tambah menu `Harga`, `Katalog`, atau tombol `Order Sekarang`.

#### Band 1 — Hero Opsi 2 (`id="beranda"`, `HeroSection.tsx`)
- **Background:** `var(--color-canvas)` (`#F6EDD9`).
- **Layout:** Grid `1` kolom di mobile `360px` (copy + CTA + trust strip di atas, 1 mockup HP di bawah), grid `12` kolom (`lg:grid-cols-12`, `6/6` atau `7/5` proporsional seimbang) di desktop `>= 1024px`.
- **Kolom Copy (persis `copy.md`):**
  - **Badge atas:** Pill `bg-[var(--color-surface-card)]` (`rounded-[var(--radius-pill)]`, `caption-uppercase` `11px`, `tracking-[0.08em]`, `#2B140E`): `"Dibuat Khusus Untuk Kamu"`
  - **Headline (`<h1>`):** `font-display`, `--text-display-xl-size` (`32px` mobile → `48px` desktop), `font-bold`, `leading-[1.08]`, `tracking-[-0.03em]`, `#2B140E`: `"Bantu Sambut Tamu Sebelum Datang"`
  - **Sub-header:** `--text-body-md-size` (`15px` → `16px`), `#432820`: `"Kami buatkan undangan digital premium dengan nama tamu personal dan RSVP real-time, siap 2x24 jam setelah data lengkap, maks. 2 revisi."`
  - **2 Tombol CTA (`flex flex-col sm:flex-row gap-3`):**
    1. Primer (`.btn-primary`, `#A3381E`, `min-h-[44px]`): **`Lihat Tema`** → `<a href="#produk">`
    2. Sekunder (`.btn-secondary`, `#FAF5EA` + hairline `#DDD0B8`, `min-h-[44px]`): **`Konsultasi WA`** → link WA default (`target="_blank" rel="noopener noreferrer"`)
  - **Trust Strip (di bawah CTA):** `text-[13px]` `font-medium` `#5E463F`:
    `2x24 jam setelah data lengkap · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar via QRIS`
  - **Larangan keras:** Tidak ada teks promo/diskon/batas order di Hero, dan tidak ada angka achievement palsu (`"100+ pasangan"`, dll.).
- **Kolom Visual — 1 Mockup HP (`390×844`):**
  - **Hanya 1 layar HP** di dalam `phone-mockup-frame` (`bg-[var(--color-surface-dark)]` `#2B140E`, border `var(--color-surface-dark-elevated)` `#3B1D15`, `rounded-[var(--radius-frame)]` `28px`, `shadow-[var(--shadow-ambient)]`, rasio patokan `aspect-[390/844]` dengan `max-w-[260px] sm:max-w-[280px] lg:max-w-[300px]` centered agar proporsional di `360px` tanpa memicu overflow).
  - Menampilkan **cover theme pertama Azure Modern** yang sudah terbuka dengan **nama tamu personal di sampul** (pasangan **`Anin & Raka`**, **`Sabtu, 20 Februari 2027`**, sapaan personal contoh tamu seperti `"Kepada Yth. Bapak/Ibu/Saudara/i"` + nama tamu + tombol visual `Buka Undangan` di dalam mockup, sesuai data demo asli Azure Modern pada PRD 5.2 & `copy.md` line 67).
  - **Dilarang** menaruh layar mockup kedua (RSVP/countdown) di Hero, dan **dilarang** memakai `<iframe>` live ke demo eksternal yang membebani loading HP `360px` (NFR-02).

#### Band 2 — Penjelasan Singkat (`IntroSection.tsx`)
- **Background:** `var(--color-canvas)` (`#F6EDD9`), border atas `1px solid var(--color-hairline-soft)`.
- **Container sempit:** `max-w-[720px] mx-auto` dengan tipografi editorial lega (`text-[17px] md:text-[20px] leading-[1.65] text-[var(--color-ink)]`):
  > `"Undangan itu salam pertama ke tamu. Sebelum hari H, sebelum mereka datang, yang mereka buka duluan adalah link dari kalian. Di Nikahiya, tamu yang buka link itu disambut pakai namanya sendiri. Tanggal, lokasi, RSVP, galeri, dan musik sudah ada di dalam satu link yang sama."`

#### Band 3 — Kenapa Nikahiya (`WhyNikahiyaSection.tsx`)
- **Header Section (`<h2>`):** `"Kenapa Nikahiya"` (`--text-display-lg-size`: `26px` mobile → `36px` desktop, `font-bold`, `#2B140E`).
- **Grid:** `grid-cols-1 md:grid-cols-2 gap-4 md:gap-6`.
- **4 Kartu `feature-card`** (`bg-[var(--color-surface-card)]` `#EFE3CA`, `border border-[var(--color-hairline)]`, `rounded-[var(--radius-lg)]`, `p-6 md:p-8`), masing-masing diawali nomor urut monospace `01`–`04` (`font-mono tabular-nums text-[13px] font-medium text-[var(--color-primary)]`) dengan judul & isi urut tetap persis `copy.md`:
  1. `01` — **Dibuat khusus untuk kalian, bukan template yang dipakai ulang** — `"Undanganmu dibuat per order, mengikuti cerita dan gaya kalian, jadi tiap undangan dikerjakan satu per satu."`
  2. `02` — **Tamu disambut dengan namanya, sebelum hari H** — `"Nama tiap tamu tampil di cover undangannya. Tamu buka link, yang menyambut namanya sendiri."`
  3. `03` — **Semua yang perlu ada, dalam satu tautan** — `"RSVP real-time, galeri foto, musik, peta lokasi, countdown, dan love story ada di satu link. Tamu tidak perlu buka link lain, dan kamu tidak perlu rekap konfirmasi hadir manual dari chat."`
  4. `04` — **Jelas dari awal: harga, waktu, dan revisi** — `"Harga ${formatRupiah(hargaNormal)}. Bayar lunas via QRIS, jadi 2x24 jam setelah data lengkap, revisi maksimal 2x. Semua tertulis sebelum kamu checkout."` *(nominal harga mengambil `hargaNormal` dinamis dari Supabase, default `Rp219.000`)*

#### Band 4 — Produk / Katalog & Harga Resmi (`id="produk"`, `CatalogSection.tsx`, `CatalogGrid.tsx`, `ProductCard.tsx`)
- **Header & Sub-header (`copy.md`):**
  - Eyebrow: `"Undangan Digital Web"` (`caption-uppercase`)
  - `<h2>`: `"Pilih tema undanganmu"` (`--text-display-lg-size`)
  - Sub-header: `"Lihat demonya dulu. Kalau cocok, lanjut checkout. Kalau masih ragu, konsultasi dulu di WA."`
  - **Banner Campaign Aktif (KONDISIONAL — HANYA dirender jika `activeCampaign !== null`):** Menampilkan `namaCampaign`, `labelDiskon`, dan `kode` promo jika ada; **tidak dirender sama sekali** saat tidak ada campaign aktif (default launch).
- **Grid Katalog (`CatalogGrid.tsx`):**
  - Grid standar (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`), bukan split kiri-kanan dan bukan hero-card tunggal lebar penuh.
  - Menampilkan maksimal **`9` produk pertama** (`INITIAL_VISIBLE_COUNT = 9`).
  - Tombol **`Show More`** (`btn-secondary`, `min-h-[44px]`) di bawah grid **HANYA dirender jika `templates.length > 9` dan masih ada item yang tersembunyi**. Saat diklik, menampilkan seluruh sisa produk. Saat launch (1 produk: `Azure Modern`), tombol `Show More` **tidak muncul di DOM**.
- **Card Produk (`ProductCard.tsx` — `bg-[var(--color-surface-soft)]` `#FAF5EA`, `border border-[var(--color-hairline)]`, `rounded-[var(--radius-lg)]`, `p-4`):**
  Urutan vertikal dari atas ke bawah wajib persis mengikuti PRD Section 5.2 & `design.md` Section 7C:
  1. **Cover:** Thumbnail rasio `aspect-[16/10]`, `rounded-[var(--radius-md)]`, `overflow-hidden`, `<Image>` `object-cover` (`alt={`Preview tema ${template.nama}`}`).
  2. **Badge *(kondisional)*:** Hanya dirender jika `template.badge` tidak `null`/kosong (`rounded-full bg-[var(--color-surface-card)] px-3 py-1 text-[12px] font-medium text-[var(--color-ink)]`). Saat `badge === null` (launch Azure Modern), elemen ini **tidak dirender**.
  3. **Disc *(kondisional)*:** Hanya dirender jika `activeCampaign !== null` (badge Terracotta `#A3381E` `text-white` berisi `activeCampaign.labelDiskon`). Jika tidak ada campaign aktif → **tidak dirender dan tidak ada harga coret**.
  4. **Rating *(kondisional)*:** Hanya dirender jika `template.rating !== null && template.rating.count > 0` (ikon bintang `#A3381E` + angka `tabular-nums` rata-rata `0.5` terdekat mis. `4.5` + `(${rating.count} ulasan)`). Sebelum ada testimoni `Disetujui` untuk theme tersebut → **tidak dirender sama sekali**.
  5. **Nama theme (`<h3>`):** `font-display text-[17px] lg:text-[18px] font-semibold text-[var(--color-ink)]` (mis. `Azure Modern`).
  6. **Harga:** `font-display text-[20px] font-bold tabular-nums text-[var(--color-ink)]`.
     - Tanpa campaign aktif: tampil `formatRupiah(hargaNormal)` (`Rp219.000`).
     - Dengan campaign aktif: tampil `formatRupiah(activeCampaign.hargaSetelahDiskon)` + harga awal coret `line-through text-[var(--color-muted-soft)]` `formatRupiah(hargaNormal)`.
  7. **CTA (2 tombol sejajar `grid grid-cols-2 gap-2`):**
     - **`Preview`** (`.btn-secondary`, `min-h-[44px]`): `<a href={template.linkDemo} target="_blank" rel="noopener noreferrer">`
     - **`Beli`** (`.btn-primary`, `min-h-[44px]`): `<Link href={`/checkout?theme=${encodeURIComponent(template.slug)}`}>`
  - **Larangan keras:** Card tidak dibungkus link ke halaman detail produk; tidak ada halaman detail produk.
- **Keterangan Harga Resmi (di bawah grid katalog, persis `copy.md` lines 165–167):**
  - Strip ringkas berlatar `var(--color-surface-card)` (`#EFE3CA`) / border hairline menampilkan teks resmi:
    `"${formatRupiah(hargaNormal)}. Bayar lunas via QRIS sebelum pengerjaan dimulai. Revisi maksimal 2x, selesai 2x24 jam setelah data lengkap. Link undangan aktif 1 tahun sejak tanggal acara."`

#### Band 5 — Cara Order (`id="cara-order"`, `HowToOrderSection.tsx`)
- **Header (`<h2>`):** `"Cara Order"`
- **Sub-header:** `"Empat langkah. Ordernya di web, konsultasinya tetap bisa di WA."`
- **4 Langkah Bernomor (`1`–`4`, terhubung visual rapi/border hairline, `1` kolom di `360px` → `2` atau `4` kolom di desktop):**
  1. `01` — **Pilih tema** — `"Buka Produk, klik Preview buat cek demonya."`
  2. `02` — **Checkout dan bayar** — `"Isi data di web, bayar lunas via QRIS dalam 1x24 jam. Tidak ada DP."`
  3. `03` — **Kirim data dan revisi** — `"Kirim data lengkap setelah bayar terverifikasi. Revisi maksimal 2x."`
  4. `04` — **Link jadi** — `"Undangan selesai 2x24 jam setelah data lengkap diterima. Link final dikirim ke kamu, aktif 1 tahun sejak tanggal acara."`
- **Catatan Konsultasi WA di bawah langkah (`copy.md` line 157):**
  - `"Mau tanya dulu sebelum checkout juga bisa. Klik Konsultasi WA, ngobrol dulu, ordernya tetap diarahkan ke checkout web biar tercatat rapi."` + tombol/tautan `Konsultasi WA` (`min-h-[44px]`, WA default `copy.md`).

#### Band 6 — Testimoni (`TestimonialsSection.tsx` — Posisi Sebelum FAQ)
- **Aturan Visibilitas Mutlak (PRD 5.3, F-15, `copy.md`):**
  - **Jika `testimonials.length === 0`, komponen wajib `return null`!** Tidak boleh ada `<section>`, tidak boleh ada heading `"Kata Mereka"`, tidak boleh ada placeholder/empty state, dan tidak boleh ada angka rating di halaman.
- **Bila `testimonials.length > 0`:**
  - Header (`<h2>`): `"Kata Mereka"`
  - Grid card (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`), tiap card (`bg-[var(--color-surface-soft)]`, `border border-[var(--color-hairline)]`, `rounded-[var(--radius-lg)]`, `p-6`) urut dari atas ke bawah:
    1. **Avatar inisial** dari `nama_tampilan` (lingkaran `#EFE3CA` / `#A3381E` maksimal 2 huruf inisial — tanpa unggah/gambar foto profil, `BR-21`)
    2. **Nama tampilan** (`nama_tampilan`)
    3. **Rating bintang** `1–5` (`#A3381E`, dilengkapi `aria-label` aksesibel `"Rating X dari 5"`)
    4. **Teks ulasan** apa adanya (maks `300` karakter)
    5. **Theme yang dipesan** (`template_nama`, label ringkas `caption` `#5E463F`)

#### Band 7 — FAQ (`id="faq"`, `FaqSection.tsx`)
- **Header (`<h2>`):** `"FAQ"`
- **Container:** `max-w-[780px] mx-auto`.
- **Accordion 5 Pertanyaan Resmi** (dari `faqItems`, default 5 pertanyaan persis `copy.md` lines 223–241):
  1. `Berapa lama undangannya jadi?`
  2. `Bayarnya gimana?`
  3. `Bisa revisi berapa kali?`
  4. `Data apa saja yang perlu disiapkan?`
  5. `Harganya berapa, sudah termasuk apa saja?` *(nominal harga pada item ke-5 mengikuti `formatRupiah(hargaNormal)` jika berasal dari fallback agar konsisten dengan harga dashboard)*
- **Aksesibilitas & Styling (`design.md` Section 5 & 9):**
  - Divider `1px solid var(--color-hairline-soft)`.
  - Setiap header accordion adalah `<button type="button">` full-width (`min-h-[44px]`, `py-4`, `aria-expanded`, `aria-controls`), fokus ring terlihat jelas, klik membuka/menutup jawaban tanpa layout shift horizontal di `360px`.

#### Band 8 — CTA Akhir (`FinalCtaSection.tsx`)
- **Surface:** Blok penuh dalam container dengan `bg-[var(--color-primary)]` (`#A3381E`), `text-[var(--color-on-primary)]` (`#FFFFFF`), `rounded-[var(--radius-lg)]` (`12px`), `p-8 md:p-12`.
- **Copy (`copy.md` lines 247–250):**
  - Header (`<h2>`): `"Siap Disambut Sebelum Datang?"`
  - Sub-header: `"Pilih temamu, bayar lunas via QRIS, link jadi 2x24 jam."`
  - **2 Tombol CTA (`min-h-[44px]`):**
    1. **`Beli Sekarang`** (`button-on-terracotta`: `bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]`) → `<a href="#produk">`
    2. **`Konsultasi WA`** (`button-secondary-on-dark` / kontras tinggi di atas terracotta: border `var(--color-accent-clay)` / `bg-[var(--color-surface-dark)] text-[var(--color-on-dark)]`) → link WA default (`target="_blank" rel="noopener noreferrer"`)

#### Band 9 — Footer (`src/components/layout/Footer.tsx` — sudah ada di Slice 1)
- Tetap memakai Footer resmi Slice 1 (`#2B140E`, `id="footer"`, logo Cream, `Disambut Sebelum Datang.`, 4 link navigasi, 5 kontak resmi termasuk link Facebook resmi, `Pembayaran via QRIS`, `Copyright Nikahiya.id`).

---

## 3. Acceptance Criteria (Definisi Selesai)

Slice 3 dinyatakan **LOLOS** apabila seluruh poin berikut terpenuhi:

- [ ] **AC-01 (Build, Typecheck, Lint & Test):** `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build` semuanya lulus (`exit 0`) tanpa error maupun warning baru.
- [ ] **AC-02 (Kelengkapan & Urutan Landing Page):** Halaman `/` menampilkan seluruh band sesuai PRD 6.1 & `copy.md`: Navbar, Hero Opsi 2 (beserta 1 mockup HP `390×844` Azure Modern & trust strip), Penjelasan Singkat, Kenapa Nikahiya (4 poin `01–04`), Produk/Katalog + keterangan harga resmi, Cara Order (4 langkah + catatan WA), Testimoni (kondisional), FAQ (5 pertanyaan accordion), CTA Akhir, dan Footer. Tidak ada section `Harga` terpisah dan tidak ada angka achievement fiktif.
- [ ] **AC-03 (Data Live Supabase — Anti Hardcode & Anti Dummy):** Produk aktif (`Azure Modern`), harga global (`Rp219.000` dari `site_settings.harga_normal`), status campaign aktif (`campaign_aktif_id`), rating (`template_ratings_public`), dan testimoni disetujui (`approved_testimonials_public`) dibaca server-side dari Supabase Slice 2. Tidak ada data dummy produk/testimoni/promo aktif yang di-hardcode.
- [ ] **AC-04 (Aturan Katalog & Tombol `Show More`):** Katalog memakai grid standar (`1` kol `360px`, `2` kol tablet, `3` kol desktop), menampilkan maksimal 9 produk pertama; tombol `Show More` **tidak dirender** jika produk `<= 9` (launch: 1 produk) dan **muncul serta membuka sisa produk** jika produk `> 9` (dibuktikan unit test).
- [ ] **AC-05 (Struktur Card Produk & Navigasi Tanpa Halaman Detail):** Setiap card berurutan: `Cover` → `Badge` (hanya jika terisi) → `Disc` (hanya jika campaign aktif) → `Rating` (hanya jika ada testimoni disetujui) → `Nama theme` → `Harga` (`tabular-nums`) → 2 tombol sejajar `Preview` (`target="_blank" rel="noopener noreferrer"` ke demo live) & `Beli` (`/checkout?theme=<slug>`). Tidak ada halaman detail produk dan tidak ada route `/checkout` yang dibangun prematur di Slice 3.
- [ ] **AC-06 (Aturan Visibilitas Testimoni):** Ketika testimoni `Disetujui` berjumlah `0` (kondisi launch Supabase saat ini), seluruh section Testimoni (`Kata Mereka`) **tidak ada di DOM sama sekali** dan card produk tidak menampilkan angka/bintang rating. Ketika ada `>= 1` testimoni `Disetujui` (dibuktikan unit test), section tampil sebelum FAQ dengan avatar inisial, nama tampilan, bintang `1–5`, ulasan, dan nama theme.
- [ ] **AC-07 (FAQ Accordion & CTA Konsultasi WA):** 5 pertanyaan resmi `copy.md` tampil sebagai accordion interaktif (`aria-expanded`, `min-h-[44px]`), dan seluruh tombol `Konsultasi WA` membuka `https://wa.me/6287723143269?text=...` (sesuai `site_settings.nomor_whatsapp_order`) dengan pesan resmi `copy.md`.
- [ ] **AC-08 (Mobile-First `360px` & Desktop `1280px`):** Di Chrome live pada viewport `360×800` dan `1280×800`, tidak ada horizontal overflow (`scrollWidth <= innerWidth`), semua tombol/CTA & accordion header punya tinggi `>= 44px`, seluruh link anchor (`Lihat Tema` → `#produk`, `Beli Sekarang` → `#produk`, navbar `#beranda`/`#produk`/`#cara-order`/`#faq`/`#footer`) bekerja, dan `0` console error / network `>= 400`.
- [ ] **AC-09 (Design Tokens & Kebersihan Kode):** Seluruh warna memakai token `design.md` (`#F6EDD9`, `#FAF5EA`, `#EFE3CA`, `#A3381E`, `#2B140E` — bukan kanvas putih `#FFFFFF`), kode bersih tanpa komentar tidak perlu, dan `SUPABASE_SERVICE_ROLE_KEY` tidak bocor ke client bundle (`.next/static/`).
- [ ] **AC-10 (Guardrails & Batas Scope):** Tidak ada halaman `/checkout`, `/order/[kode]`, atau 11 menu `/admin` Slice 4–5; tidak ada penyebutan `clicky`, transfer bank/rekening, DP, atau payment gateway di luar kalimat negasi resmi `copy.md`; repo `heycahya/wedding-invitation`, domain/DNS `nikahiya.my.id`, dan file QRIS asli tidak tersentuh; tidak ada `git commit`/`git push` otomatis.

---

## 4. Panduan Pengujian untuk Model C (Tester)

1. Jalankan verifikasi statis & build (`typecheck`, `lint`, `vitest run`, `next build`) — pastikan seluruh unit test lama (Slice 1–2) + unit test baru (Slice 3: `CatalogGrid`, `TestimonialsSection`, `FaqSection`, `landing` service) lulus semua.
2. Verifikasi koneksi data live Supabase pada `next start` (`GET /` dengan `.env.local` terpasang):
   - Pastikan card **`Azure Modern`** tampil dengan harga **`Rp219.000`** dari Supabase `site_settings`, tombol `Preview` menunjuk `https://nikahiya-template-1.pages.dev` (`target="_blank"`), tombol `Beli` menunjuk `/checkout?theme=01-azure-modern`.
   - Pastikan **tidak ada** badge kosong, **tidak ada** label diskon / harga coret, **tidak ada** rating di card, **tidak ada** tombol `Show More`, dan **tidak ada** section `"Kata Mereka"` di DOM HTML (karena 0 testimoni disetujui & 0 campaign aktif di database live).
3. Uji visual & interaksi di headless Chrome pada viewport **`360×800`** dan **`1280×800`**:
   - Cek `scrollWidth <= innerWidth` di kedua viewport.
   - Cek mockup HP Hero tampil 1 layar saja (`Anin & Raka`) tanpa overflow, trust strip rapi, 4 kartu Kenapa Nikahiya, 1 kartu katalog `Azure Modern`, 4 langkah Cara Order, 5 accordion FAQ dapat dibuka/tutup, dan CTA Akhir `#A3381E`.
   - Cek touch target `>= 44px` pada CTA utama/sekunder, `Preview`, `Beli`, dan tombol FAQ.
   - Cek `0` console error, `0` JS exception, `0` failed network request (`>= 400`).
4. Audit guardrails & kebersihan:
   - Cek `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY`.
   - Cek tidak ada route `/checkout` atau detail produk (`/produk/...`) yang dibuat prematur.
   - Cek tidak ada `clicky`, rekening, payment gateway, dummy data, atau sentuhan ke `invitation-templates`.
5. Tulis test report lengkap di `.agents/reports/003-slice-3-test-report.md` beserta pesan update untuk Mamat.
