# Test Report — GitHub Issue #3 (Fase 1 / Slice 3: Landing Page & Katalog Template)

- **Repository:** `heycahya/nikahiya` (`/storage/emulated/0/Development/nikahiya`)
- **Issue:** `#3` ([003-slice-3-landing-katalog.md](file:///storage/emulated/0/Development/nikahiya/.agents/issues/003-slice-3-landing-katalog.md))
- **Role Penguji:** Model C — Tester (verifikasi independen tanpa mengubah kode)
- **Tanggal Uji:** 2026-12-20
- **Status Keseluruhan:** **PASS WITH 1 ASSET ISSUE (9/10 AC Lolos Penuh, 1 Temuan HIGH pada Aset Gambar `og-social-card.png` di AC-10 — 0 Bug Kode)**

---

## 1. Lingkungan & Cakupan Pengujian

- **Kode & Build:** Karena workspace `/storage/emulated/0/Development/nikahiya` berada pada filesystem Android FUSE (`noexec`), static checks (`tsc`, `eslint`, `vitest`), `next build`, dan `next start` dijalankan pada runner internal `/data/user/0/com.agy/files/projects/nikahiya` setelah diverifikasi identik 100% dengan workspace (`diff -rq` pada `src/` dan `next.config.ts` = 0 perbedaan).
- **Database Live:** Terhubung ke proyek Supabase live `ukkvvalsvliebxptcdwu` (`web-nikahiya`) dengan 4 migrasi Slice 2 terpasang (`templates`: 1 baris `Azure Modern`, `site_settings`: `harga_normal = 219000`, `campaign_aktif_id = null`, `nomor_whatsapp_order = "6287723143269"`, `approved_testimonials_public`: 0 baris).
- **Browser Live:** Headless Chromium CDP pada viewport `360×800` (mobile-first) dan `1280×800` (desktop), plus inspeksi visual langsung terhadap [og-social-card.png](file:///storage/emulated/0/Development/nikahiya/public/assets/images/og-social-card.png).

---

## 2. Hasil Acceptance Criteria (`AC-01` s.d. `AC-10`)

| Kriteria | Ringkasan Hasil Uji | Status |
| :--- | :--- | :--- |
| **AC-01 (Build, Typecheck, Lint & Test)** | `tsc --noEmit` (`exit 0`), `eslint .` (`exit 0`), `vitest run` (`exit 0`, **14 file test / 37 test** lulus semua), dan `next build` (`exit 0`: `ƒ /` `2.23 kB`, `ƒ /admin`, `ƒ /admin/login`, `ƒ Middleware` `96.5 kB`). | **PASS** |
| **AC-02 (Kelengkapan & Urutan Landing Page)** | Seluruh band tampil urut sesuai PRD 6.1 & `copy.md`: Navbar (`Beranda`, `Produk`, `Cara Order`, `FAQ`, `Kontak`), Hero Opsi 2 (`#beranda` + 1 mockup HP `390×844` `Anin & Raka`, `0` iframe), Penjelasan Singkat, Kenapa Nikahiya (4 kartu `01–04`), Produk/Katalog (`#produk`) + strip harga resmi, Cara Order (`#cara-order`, 4 langkah + catatan WA), Testimoni (hidden saat 0), FAQ (`#faq`, 5 accordion), CTA Akhir (`rgb(163, 56, 30)` / `#A3381E`), dan Footer. Tidak ada section `Harga` terpisah dan tidak ada angka achievement fiktif. | **PASS** |
| **AC-03 (Data Live Supabase — Anti Hardcode & Anti Dummy)** | `src/app/page.tsx` (`force-dynamic`) + `src/lib/services/landing.ts` membaca live dari Supabase (`Azure Modern`, `Rp219.000`, `campaign_aktif_id = null`, `approved_testimonials_public = 0`). Tidak ada dummy template, dummy testimoni, atau promo aktif hardcoded. | **PASS** |
| **AC-04 (Aturan Katalog & Tombol `Show More`)** | Grid standar `1/2/3` kolom (`CatalogGrid.tsx`), `INITIAL_VISIBLE_PRODUCTS = 9`. Pada live DB (1 produk), tombol `Show More` tidak dirender. Unit test `CatalogGrid.test.tsx` membuktikan `<= 9` tanpa `Show More` dan `> 9` (11 item) memunculkan & membuka sisa item. | **PASS** |
| **AC-05 (Struktur Card Produk & Tanpa Halaman Detail)** | Urutan elemen `ProductCard.tsx` sesuai PRD 5.2: Cover (`16/10`) → Badge (hidden saat `null`) → Disc (hidden saat no campaign) → Rating (hidden saat `null`) → Nama (`Azure Modern`) → Harga (`Rp219.000`, `tabular-nums`) → 2 tombol sejajar `Preview` (`https://nikahiya-template-1.pages.dev`, `target="_blank" rel="noopener noreferrer"`) & `Beli` (`/checkout?theme=01-azure-modern`, `prefetch={false}`). `GET /produk/01-azure-modern` → `404`; `GET /checkout?theme=01-azure-modern` → `404`. | **PASS** |
| **AC-06 (Aturan Visibilitas Testimoni)** | Pada live DB (`0` testimoni disetujui), `#testimoni` dan teks `"Kata Mereka"` tidak ada di DOM sama sekali (`return null`), dan card produk tidak menampilkan rating. Unit test `TestimonialsSection.test.tsx` membuktikan kondisi `0` (hidden) dan `>= 1` (tampil avatar inisial, nama tampilan, bintang `1–5`, ulasan, nama theme). | **PASS** |
| **AC-07 (FAQ Accordion & CTA Konsultasi WA)** | 5 pertanyaan resmi `copy.md` tampil sebagai accordion (`aria-expanded`, `aria-controls`, `min-h-[44px]`), lulus uji klik buka/tutup di Chrome live (`["true","false"]` → `["false","true"]` → `["false","false"]`). Ketiga tombol `Konsultasi WA` (Hero, Cara Order, CTA Akhir) mengarah ke `https://wa.me/6287723143269?text=Halo%20kak%2C%20aku%20mau%20konsultasi%20dulu%20soal%20undangan%20digital%20di%20Nikahiya.id.` (`target="_blank" rel="noopener noreferrer"`). | **PASS** |
| **AC-08 (Mobile-First `360px` & Desktop `1280px`)** | Mobile `360×800`: `scrollWidth: 360` (`overflowPass: true`), `minCtaHeight: 44px`, cover image ter-render penuh (`complete: true`, `360×189`). Desktop `1280×800`: `scrollWidth: 1265` (`overflowPass: true`). Anchor `Lihat Tema` & `Beli Sekarang` → `#produk`. `badResponses: []`, `consoleErrors: []`, `exceptions: []`. | **PASS** |
| **AC-09 (Design Tokens & Kebersihan Kode)** | Kanvas memakai `#F6EDD9` (`rgb(246, 237, 217)`), permukaan kartu `#FAF5EA`/`#EFE3CA`, CTA Akhir `#A3381E` (`rgb(163, 56, 30)`). Kode Slice 3 bersih tanpa komentar tidak perlu. `.next/static/` bebas `SUPABASE_SERVICE_ROLE_KEY` (`NO_CLIENT_BUNDLE_LEAK`). | **PASS** |
| **AC-10 (Guardrails & Batas Scope)** | Kode, teks SQL, route (`/` , `/admin`, `/admin/login`), QRIS (`147401` byte, SHA-256 identik), repo `invitation-templates` (`Nov 27 11:17`), dan git (tanpa commit/push) semuanya bersih — **NAMUN ditemukan teks `clicky.id/nikahiya` masih tercetak di dalam piksel gambar statis `public/assets/images/og-social-card.png`** (lihat Bagian 4). | **ISSUE (ASET)** |

---

## 3. Bukti Eksekusi Command & Pemeriksaan Live

### A. Static Checks, Test & Build
- `diff -rq` workspace vs runner (`src/` & `next.config.ts`) → identik (`0` perbedaan)
- `node ./node_modules/typescript/bin/tsc --noEmit` → `exit 0`
- `node ./node_modules/eslint/bin/eslint.js .` → `exit 0`
- `node ./node_modules/vitest/vitest.mjs run` → `exit 0` (`14 passed`, `37 passed`, `20.52s`)
  - Unit test Slice 3 baru: `landing.test.ts` (3), `CatalogGrid.test.tsx` (4), `TestimonialsSection.test.tsx` (2), `FaqSection.test.tsx` (1)
- `grep -rn "SUPABASE_SERVICE_ROLE_KEY" .next/static/` → `NO_CLIENT_BUNDLE_LEAK`

### B. Audit Supabase Live (`ukkvvalsvliebxptcdwu`)
- `public.templates`: 1 baris (`Azure Modern`, `slug: 01-azure-modern`, `badge: null`, `gambar_preview: /assets/images/og-social-card.png`, `link_demo: https://nikahiya-template-1.pages.dev`, `status_aktif: true`)
- `public.site_settings`: `harga_normal = 219000`, `campaign_aktif_id = null`, `nomor_whatsapp_order = "6287723143269"`, `teks_faq` (5 item), `teks_landing` (7 key persis `copy.md`)
- `public.approved_testimonials_public`: `0` baris

### C. Audit Live Chrome CDP (`360×800` & `1280×800`) & Route Guard
- `GET /checkout?theme=01-azure-modern` → HTTP `404` (sesuai scope Slice 3)
- `GET /produk/01-azure-modern` → HTTP `404` (tidak ada halaman detail produk)
- `360×800`: `innerWidth: 360`, `scrollWidth: 360`, `overflowPass: true`, `minCtaHeight: 44`, `bodyBg: rgb(246, 237, 217)`
- `1280×800`: `innerWidth: 1280`, `scrollWidth: 1265`, `overflowPass: true`
- `coverImg`: `complete: true`, `naturalWidth: 360`, `naturalHeight: 189` (`/_next/image?url=%2Fassets%2Fimages%2Fog-social-card.png&w=750&q=75`)
- `faqToggle`: `before: ["true","false"]` → `afterOpen: ["false","true"]` → `afterClose: ["false","false"]`
- `badResponses`: `[]`, `consoleErrors`: `[]`, `exceptions`: `[]`

### D. Audit Guardrails & Aset
- Grep `clicky|rekening|transfer bank|\bdp\b|uang muka|cicilan|midtrans|xendit|tripay|wrangler|cloudflare|100\+ pasangan|dummy|lorem ipsum` pada `src/`, `supabase/`, `README.md`, `.env.example`: hanya kalimat negasi resmi `copy.md` (`Tidak ada DP, tidak ada cicilan, tidak pakai transfer bank`), assertion negatif `Footer.test.tsx`, dan dokumentasi anti-dummy di `README.md`.
- `public/assets/images/qris-nikahiya.jpg`: `147401` byte, SHA-256 `ff2d91a1a1c9a22d3db312e92cab2378753e344c86261c1d7741006d4c4c1d48` (utuh).
- `/storage/emulated/0/Development/invitation-templates`: tidak tersentuh (`Nov 27 11:17`).
- `git log -n 1 --oneline`: `6b5f9c0` (belum ada commit/push baru).

---

## 4. Temuan Bug / Masalah (Untuk Mamat & Model D)

### 1. [HIGH — Pelanggaran Guardrail Clicky pada Aset Gambar] `public/assets/images/og-social-card.png` masih memuat teks `clicky.id/nikahiya`
- **Bukti:** Inspeksi visual langsung pada [og-social-card.png](file:///storage/emulated/0/Development/nikahiya/public/assets/images/og-social-card.png) menunjukkan teks kecil **`@nikahiya.id · clicky.id/nikahiya`** tercetak di bagian bawah gambar PNG (aset bawaan Slice 1, tidak terdeteksi grep teks karena tertanam di piksel gambar).
- **Dampak (2 permukaan publik):**
  1. Tampil langsung sebagai **cover kartu produk `Azure Modern`** di section Katalog (`#produk`) karena `templates.gambar_preview` pada [seed.sql](file:///storage/emulated/0/Development/nikahiya/supabase/seed.sql#L18) dan tabel `public.templates` Supabase live menunjuk ke `/assets/images/og-social-card.png`.
  2. Dipakai sebagai **`meta[property="og:image"]`** dan Twitter Card lewat [site.ts](file:///storage/emulated/0/Development/nikahiya/src/config/site.ts#L27), sehingga ikut muncul saat tautan web dibagikan ke WhatsApp atau media sosial.
- **Aturan yang Dilanggar:** `AGENTS.md` poin 6 & `AC-10` Issue #3 (*"jangan mempertahankan atau menautkan Clicky"*).
- **Rekomendasi Perbaikan (Model D):**
  - Ganti / regenerasi `public/assets/images/og-social-card.png` (1200×630) agar bersih dari `clicky.id/nikahiya` (misalnya hanya `@nikahiya.id` atau logo + tagline `Undangan Pernikahan Digital Modern`).
  - *(Opsional, sesuai keputusan Mamat/Cahya)*: siapkan gambar cover terpisah khusus untuk tema `Azure Modern` agar tidak memakai gambar OG sosial yang sama, lalu perbarui `templates.gambar_preview` di `seed.sql` dan DB live.

### 2. [INFO — Non-Blocking] Coverage Otomatis Vitest
- Sama seperti Slice 2, `@vitest/coverage-v8` belum terpasang sehingga persentase coverage otomatis tidak dihitung (seluruh 14 file / 37 test lulus penuh).
