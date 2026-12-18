# Issue 001 — [Fase 1 / Slice 1] Bootstrap Next.js + TypeScript, Assets, Design Tokens, Font & Layout Shell (Navbar + Footer)

- **Fase:** Fase 1 — MVP (`Slice 1 dari 5`)
- **Repo:** `heycahya/nikahiya` (branch `main`)
- **Peran Eksekutor:** Model B (Builder) → diverifikasi Model C (Tester) → perbaikan bug (jika ada) oleh Model D (Fixer)
- **Sumber Acuan Tunggal:**
  - `.agents/docs/prd.md` (`v1.0 Final` — khususnya Section 6.1, 7, 8, 11, 12)
  - `.agents/docs/copy.md` (`v1.0 Final` — khususnya Aturan Copy, Navbar, Footer, Pesan WA)
  - `.agents/docs/design.md` (`v1.0` — seluruh token YAML, Section 1–10)
  - `AGENTS.md`

---

## 1. Tujuan Slice 1

Menyiapkan fondasi aplikasi **Next.js (App Router) + TypeScript** yang bersih, siap produksi untuk Vercel free tier, memindahkan aset statis brand & QRIS ke `public/`, menerapkan seluruh **design tokens** & tipografi resmi (**Switzer** + **Plus Jakarta Sans** + **JetBrains Mono**), membangun **Root Layout + Navbar + Footer** sesuai `copy.md` & `design.md` (mobile-first `360px`), merapikan `.gitignore` & `.env.example`, serta memperbarui `README.md`.

### In Scope (Wajib Dikerjakan di Slice 1)
1. Bootstrap Next.js (App Router) + TypeScript strict + ESLint + Vitest/RTL testing harness tanpa menimpa `.agents/`, `AGENTS.md`, atau `.git/`.
2. Pembaruan `.gitignore` (hapus sisa Cloudflare Pages, tambah ignore Next.js/Vercel/Node, pastikan `!.env.example` tidak ter-ignore).
3. Pembuatan `.env.example` lengkap dengan placeholder variabel client & server-only (tanpa secret asli).
4. Migrasi seluruh 21 file aset dari `assets/` ke `public/assets/` (+ `/favicon.ico`), verifikasi `site.webmanifest` & integritas byte `qris-nikahiya.jpg`.
5. Implementasi seluruh design tokens dari `.agents/docs/design.md` (`src/styles/tokens.css` & `src/app/globals.css`).
6. Konfigurasi font **Switzer**, **Plus Jakarta Sans**, dan **JetBrains Mono**.
7. Implementasi `src/app/layout.tsx` (metadata SEO/OG/icons/manifest), komponen `Navbar` (+ `MobileNavDrawer` untuk `360px`), `Footer`, konfigurasi `src/config/site.ts`, dan shell page sementara `src/app/page.tsx` untuk verifikasi layout & navigasi anchor.
8. Pembaruan `README.md` (dan penyesuaian path aset QRIS di `AGENTS.md` bila `assets/` dipindah ke `public/assets/`).
9. Unit/component test & verifikasi `typecheck`, `lint`, `test`, `build`, serta visual check `360×800` & `1280×800`.

### Out of Scope (DILARANG Dikerjakan di Slice 1)
- Setup tabel/migrasi Supabase, RLS, Auth, Storage, atau helper harga/promo/order/invoice *(masuk Slice 2)*.
- Konten penuh Landing Page (Hero mockup HP, Penjelasan Singkat, Kenapa Nikahiya, Katalog Produk `Azure Modern`, Cara Order, Testimoni, FAQ, CTA Akhir) *(masuk Slice 3)*.
- Checkout 3 langkah, halaman QRIS bayar, tracking `/order/[kode]`, invoice PDF, form testimoni *(masuk Slice 4)*.
- Dashboard Admin `/admin` 11 menu *(masuk Slice 5)*.
- Perubahan apa pun pada repo `heycahya/wedding-invitation` (`01-azure-modern`), penyambungan domain `nikahiya.my.id` / DNS, deploy ke Vercel, atau penyebutan/tautan Clicky.
- **`git commit` dan `git push` dilarang dilakukan tanpa perintah eksplisit dari Cahya.**

---

## 2. Spesifikasi Teknis Low-Level

### 2.1 Bootstrap Next.js + TypeScript

Karena root repo sudah berisi `.git/`, `.agents/`, `AGENTS.md`, `README.md`, `.gitignore`, dan `assets/`, **jangan jalankan `npx create-next-app .` yang menimpa file existing**. Lakukan scaffold secara terukur dan terkendali:

1. **Dependensi Inti (`package.json`):**
   - `next` (versi stabil App Router yang didukung Vercel free tier, mis. Next.js 15.x), `react`, `react-dom`
   - Dev dependencies: `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss` (v4) + `@tailwindcss/postcss`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
   - **Larangan:** Jangan menambah UI component library beropini (MUI, Chakra, Ant Design, dll.), CSS-in-JS berat, atau layanan berbayar di luar PRD Section 8.
2. **Skrip `package.json` wajib tersedia:**
   - `"dev": "next dev"`
   - `"build": "next build"`
   - `"start": "next start"`
   - `"lint": "next lint"` (atau `eslint .` sesuai versi Next.js terpilih)
   - `"typecheck": "tsc --noEmit"`
   - `"test": "vitest run"`
   - `"test:watch": "vitest"`
3. **Konfigurasi TypeScript (`tsconfig.json`):**
   - `"strict": true`
   - `"noUncheckedIndexedAccess": true`
   - `"paths": { "@/*": ["./src/*"] }`
   - `"exclude": ["node_modules", ".agents"]` *(agar skrip/file di `.agents/` tidak pernah ikut di-typecheck oleh Next.js)*
4. **Konfigurasi Next.js (`next.config.ts`):**
   - `poweredByHeader: false`
   - `images: { formats: ["image/avif", "image/webp"] }`
   - Security headers dasar untuk semua route (`/(.*)`):
     - `X-Content-Type-Options: nosniff`
     - `Referrer-Policy: strict-origin-when-cross-origin`
     - `X-Frame-Options: DENY`
5. **Konfigurasi Test (`vitest.config.ts`):**
   - Environment `jsdom`, setup file `src/test/setup.ts` (`@testing-library/jest-dom/vitest`), alias `@` → `./src`, exclude `.agents/**` dan `node_modules/**`.
6. **Struktur Direktori Target Slice 1:**
   ```text
   ├── public/
   │   ├── favicon.ico
   │   ├── fonts/                       # Self-hosted Switzer .woff2 (jika opsi local dipakai)
   │   └── assets/
   │       ├── icons/                   # 9 file dari assets/icons/ (incl. site.webmanifest)
   │       ├── images/                  # og-social-card.png, qris-nikahiya.jpg
   │       └── logo/
   │           ├── horizontal/          # 4 SVG
   │           ├── stacked/             # 2 SVG
   │           └── symbol/              # 4 SVG
   ├── src/
   │   ├── app/
   │   │   ├── globals.css
   │   │   ├── layout.tsx
   │   │   └── page.tsx                 # Shell smoke page sementara (bukan Landing Page Slice 3)
   │   ├── components/
   │   │   └── layout/
   │   │       ├── Navbar.tsx
   │   │       ├── MobileNavDrawer.tsx
   │   │       ├── Footer.tsx
   │   │       └── __tests__/
   │   │           ├── Navbar.test.tsx
   │   │           └── Footer.test.tsx
   │   ├── config/
   │   │   └── site.ts                  # Brand constants, nav links, 5 kontak resmi, WA helper
   │   ├── styles/
   │   │   └── tokens.css               # Seluruh token dari .agents/docs/design.md
   │   └── test/
   │       └── setup.ts
   ├── .env.example
   ├── .gitignore
   ├── next.config.ts
   ├── package.json
   ├── postcss.config.mjs
   ├── tsconfig.json
   └── vitest.config.ts
   ```

---

### 2.2 Pembaruan `.gitignore`

Kondisi `.gitignore` saat ini masih mengandung `.wrangler/` & `.dev.vars` (sisa Cloudflare Pages) dan rule `.env.*` yang akan ikut mengabaikan `.env.example`. Perbarui `.gitignore` agar mencakup:

- **OS & Editor:** `.DS_Store`, `Thumbs.db`, `*.swp`, `*.swo`
- **Dependencies & Build Next.js:** `node_modules/`, `.next/`, `out/`, `build/`, `*.tsbuildinfo`, `next-env.d.ts`
- **Testing:** `coverage/`
- **Vercel:** `.vercel/`
- **Environment & Logs:**
  ```gitignore
  .env
  .env.*
  !.env.example
  *.log
  npm-debug.log*
  ```
- **ECC Local State & Runtime:**
  ```gitignore
  .agents/node_modules/
  .agents/ecc-install-state.json
  ```
- **Hapus** blok `# Cloudflare Pages local tooling` (`.wrangler/`) dan `.dev.vars`.
- **Verifikasi wajib:** `git check-ignore .env.example` tidak boleh mengembalikan hasil (artinya `.env.example` dapat di-track), sedangkan `git check-ignore .env.local` harus mengembalikan `.env.local`.

---

### 2.3 Pembuatan `.env.example`

Buat `.env.example` di root repo dengan placeholder kosong/non-rahasia sesuai arsitektur PRD Section 8 & NFR-05:

```env
# Site URL (ganti ke https://nikahiya.my.id hanya saat launch di Vercel production)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Nomor WhatsApp resmi Nikahiya.id (format internasional tanpa +, sesuai copy.md: 0877-2314-3269)
NEXT_PUBLIC_WHATSAPP_NUMBER=6287723143269

# Supabase — Public Client (aman diekspos ke browser, dilindungi RLS)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Supabase — Server Only (JANGAN beri prefix NEXT_PUBLIC_ dan JANGAN commit nilai asli)
SUPABASE_SERVICE_ROLE_KEY=
```

---

### 2.4 Migrasi Aset `assets/` → `public/assets/`

Saat ini ada **21 file** di `assets/` (`9` di `assets/icons/`, `2` di `assets/images/`, `10` di `assets/logo/{horizontal,stacked,symbol}/`). Lakukan migrasi bersih tanpa duplikasi:

1. Pindahkan seluruh pohon direktori `assets/` ke `public/assets/`:
   - `assets/icons/*` → `public/assets/icons/*` (`apple-touch-icon.png`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png`, `favicon.ico`, `favicon.svg`, `icon-192.png`, `icon-512.png`, `site.webmanifest`)
   - `assets/images/*` → `public/assets/images/*` (`og-social-card.png`, `qris-nikahiya.jpg`)
   - `assets/logo/{horizontal,stacked,symbol}/*` → `public/assets/logo/{horizontal,stacked,symbol}/*` (`10` SVG transparan)
2. Salin `public/assets/icons/favicon.ico` juga ke `public/favicon.ico` agar permintaan root `/favicon.ico` oleh browser/crawler selalu menghasilkan HTTP `200`.
3. Pastikan `public/assets/icons/site.webmanifest` tetap valid JSON dan path icon-nya cocok persis dengan URL publik Next.js:
   - `"/assets/icons/icon-192.png"` → tersaji dari `public/assets/icons/icon-192.png`
   - `"/assets/icons/icon-512.png"` → tersaji dari `public/assets/icons/icon-512.png`
   - `theme_color`: `"#A3381E"`, `background_color`: `"#F6EDD9"`
4. Pastikan file QRIS resmi `public/assets/images/qris-nikahiya.jpg` **identik byte-for-byte (`147.401` byte)** — dilarang mengubah ukuran, mengompres ulang, atau menggambar ulang QRIS (PRD BR-08 & Section 12 poin 4).
5. Hapus folder `assets/` lama di root setelah seluruh 21 file terkonfirmasi ada di `public/assets/`.
6. Perbarui tautan path QRIS di `AGENTS.md` (Rule 3) agar menunjuk ke `public/assets/images/qris-nikahiya.jpg` (sesuai PRD Section 8 yang mengizinkan `assets/` / `public/`).

---

### 2.5 Design Tokens (`src/styles/tokens.css` & `src/app/globals.css`)

Terapkan seluruh token dari `.agents/docs/design.md` sebagai sumber kebenaran CSS tunggal (dilarang memakai warna hardcode acak di komponen):

1. **`src/styles/tokens.css` (`:root`):**
   - **Brand & Accent:**
     - `--color-primary: #A3381E;`
     - `--color-primary-active: #862C16;`
     - `--color-primary-soft: #F2DFD5;`
     - `--color-primary-disabled: #DECBB8;`
     - `--color-accent-clay: #E6BFA9;`
   - **Surfaces & Neutrals:**
     - `--color-canvas: #F6EDD9;`
     - `--color-surface-soft: #FAF5EA;`
     - `--color-surface-card: #EFE3CA;`
     - `--color-surface-strong: #E5D5B6;`
     - `--color-surface-dark: #2B140E;`
     - `--color-surface-dark-elevated: #3B1D15;`
     - `--color-hairline: #DDD0B8;`
     - `--color-hairline-soft: #EAE0CB;`
   - **Ink & Text:**
     - `--color-ink: #2B140E;`
     - `--color-body: #432820;`
     - `--color-muted: #5E463F;`
     - `--color-muted-soft: #735A52;`
     - `--color-on-primary: #FFFFFF;`
     - `--color-on-dark: #F6EDD9;`
     - `--color-on-dark-soft: #E6BFA9;`
     - `--color-mono-dark: #111111;`
     - `--color-mono-light: #FFFFFF;`
   - **Semantic Status:**
     - `--color-success: #2E6F40;`, `--color-success-surface: #E3EFE6;`
     - `--color-warning: #A66314;`, `--color-warning-surface: #F6E9D2;`
     - `--color-error: #B42318;`, `--color-error-surface: #F9E2E0;`
     - `--color-info: #3B5998;`, `--color-info-surface: #E5EAF5;`
   - **Border Radius:**
     - `--radius-xs: 4px;`, `--radius-sm: 6px;`, `--radius-md: 8px;`, `--radius-lg: 12px;`, `--radius-xl: 16px;`, `--radius-frame: 28px;`, `--radius-pill: 9999px;`
   - **Spacing:**
     - `--space-xxs: 4px;`, `--space-xs: 8px;`, `--space-sm: 12px;`, `--space-md: 16px;`, `--space-lg: 24px;`, `--space-xl: 32px;`, `--space-xxl: 48px;`
     - `--space-section-mobile: 56px;`, `--space-section-desktop: 88px;`
     - `--container-max: 1200px;`, `--nav-height: 64px;`
   - **Elevation & Focus:**
     - `--shadow-ambient: 0 12px 32px -12px rgba(43, 20, 14, 0.14);`
     - `--focus-ring: 0 0 0 3px rgba(163, 56, 30, 0.16);`
   - **Typography Stacks & Responsive Scale:**
     - `--font-display: var(--font-switzer), var(--font-plus-jakarta-sans), -apple-system, BlinkMacSystemFont, sans-serif;`
     - `--font-body: var(--font-plus-jakarta-sans), var(--font-switzer), -apple-system, BlinkMacSystemFont, sans-serif;`
     - `--font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace;`
     - Token ukuran mobile-first (`360px`) dengan `@media (min-width: 1024px)` untuk scale desktop (`display-xl: 32px -> 48px`, `display-lg: 26px -> 36px`, `display-md: 22px -> 28px`, dst. sesuai tabel Section 4 `design.md`).
2. **`src/app/globals.css`:**
   - Import Tailwind v4 (`@import "tailwindcss";`) dan `@import "../styles/tokens.css";`, lalu definisikan `@theme inline { ... }` yang memetakan seluruh token warna, font, radius, dan spacing ke utility Tailwind.
   - Base styles:
     - `html`: `scroll-behavior: smooth;`, `scroll-padding-top: calc(var(--nav-height) + 16px);`, `background-color: var(--color-canvas);`, `color: var(--color-ink);`.
     - `body`: `font-family: var(--font-body);`, `background-color: var(--color-canvas);`, `color: var(--color-body);`, `min-height: 100dvh;`, `overflow-x: clip;` (mencegah overflow horizontal di `360px`).
     - `:focus-visible`: `outline: 2px solid var(--color-primary); outline-offset: 2px; box-shadow: var(--focus-ring);`.
     - `.tabular-nums`: `font-variant-numeric: tabular-nums;`.
     - `@media (prefers-reduced-motion: reduce)` → `html { scroll-behavior: auto; }`.
   - Sediakan base component classes / primitives yang konsisten untuk dipakai ulang di Slice 3–5 (`.btn-primary`, `.btn-secondary`, `.container-page`, `.sr-skip-link`) dengan `min-height: 44px` pada semua tombol interaktif.

---

### 2.6 Setup Font (`Switzer` + `Plus Jakarta Sans` + `JetBrains Mono`)

1. **Plus Jakarta Sans** (`weight: ["400", "500", "600", "700"]`, `subsets: ["latin"]`, `variable: "--font-plus-jakarta-sans"`, `display: "swap"`) via `next/font/google`.
2. **JetBrains Mono** (`weight: ["400", "500"]`, `subsets: ["latin"]`, `variable: "--font-jetbrains-mono"`, `display: "swap"`) via `next/font/google`.
3. **Switzer** (ITF Free Font License — Fontshare, `400`, `500`, `600`, `700`):
   - **Opsi A (Utama — Self-hosted `next/font/local`):** Simpan file `Switzer-Regular.woff2`, `Switzer-Medium.woff2`, `Switzer-Semibold.woff2`, `Switzer-Bold.woff2` di `public/fonts/` dan load via `next/font/local` dengan `variable: "--font-switzer"` & `display: "swap"`.
   - **Opsi B (Fallback resmi bila download font `.woff2` ke lokal tidak tersedia saat build):** Load stylesheet Fontshare resmi (`https://api.fontshare.com/v2/css?f[]=switzer@400,500,600,700&display=swap`) di `<head>` disertai `<link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />` dan definisikan `--font-switzer: 'Switzer'` di `:root`.
   - Model B wajib mencatat opsi mana yang digunakan pada laporan selesai dan memverifikasi tidak ada request font 404.

---

### 2.7 Konfigurasi Site (`src/config/site.ts`), Root Layout, Navbar & Footer

#### A. `src/config/site.ts` (Single Source untuk Shell & Kontak)
Ekspor konstanta terketik ketat (`as const`) persis sesuai `.agents/docs/copy.md`:
- `SITE_NAME`: `"Nikahiya.id"`
- `SITE_TAGLINE`: `"Disambut Sebelum Datang."`
- `NAV_LINKS`:
  1. `{ label: "Beranda", href: "/#beranda" }`
  2. `{ label: "Produk", href: "/#produk" }`
  3. `{ label: "Cara Order", href: "/#cara-order" }`
  4. `{ label: "FAQ", href: "/#faq" }`
- `NAV_CONTACT_LINK`: `{ label: "Kontak", href: "/#footer" }`
- `FOOTER_CONTACTS` (teks label & tampilan persis `copy.md`):
  - WhatsApp: `0877-2314-3269` (URL helper `buildWhatsAppUrl(themeName?)` dengan pesan default `"Halo kak, aku mau konsultasi dulu soal undangan digital di Nikahiya.id."` dan varian tema `"Halo kak, aku mau konsultasi dulu soal tema [nama tema] di Nikahiya.id."`)
  - Gmail: `nikahiya.id@gmail.com` (`mailto:nikahiya.id@gmail.com`)
  - Instagram: `@nikahiya.id` (`https://instagram.com/nikahiya.id`)
  - Facebook: `Nikahiya ID` (`https://facebook.com`, atau tanpa link palsu jika slug FB belum dikonfirmasi — tampilkan teks `Nikahiya ID` secara jelas, jangan mengarang URL yang mati)
  - Threads: `@nikahiya.id` (`https://www.threads.net/@nikahiya.id`)
- `FOOTER_PAYMENT_NOTE`: `"Pembayaran via QRIS"`
- `FOOTER_COPYRIGHT`: `"Copyright Nikahiya.id"`

#### B. Root Layout (`src/app/layout.tsx`)
- `<html lang="id" className={...fontVariables}>`
- Export `metadata: Metadata` dan `viewport: Viewport`:
  - `metadataBase`: dari `process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"`
  - `title`: `{ default: "Nikahiya.id — Disambut Sebelum Datang.", template: "%s | Nikahiya.id" }`
  - `description`: `"Undangan digital pernikahan premium dengan nama tamu personal dan RSVP real-time, selesai 2x24 jam setelah data lengkap, maksimal 2 revisi."`
  - `manifest`: `"/assets/icons/site.webmanifest"`
  - `icons`: `/assets/icons/favicon.svg`, `/assets/icons/favicon-32.png`, `/favicon.ico`, `apple: "/assets/icons/apple-touch-icon.png"`
  - `openGraph`: `title`, `description`, `locale: "id_ID"`, `type: "website"`, `images: [{ url: "/assets/images/og-social-card.png", width: 1200, height: 630, alt: "Nikahiya.id — Disambut Sebelum Datang." }]`
  - `twitter`: `card: "summary_large_image"`, `images: ["/assets/images/og-social-card.png"]`
  - `viewport`: `themeColor: "#A3381E"`, `width: "device-width"`, `initialScale: 1`
- Struktur body:
  - Skip link (`<a href="#main-content" className="sr-skip-link">Loncat ke konten utama</a>`)
  - `<Navbar />`
  - `<main id="main-content">{children}</main>`
  - `<Footer />`
  *(Catatan untuk Slice 5 nanti: saat `/admin` dibangun, route group `(public)` & `(admin)` dapat memisahkan shell publik dari shell admin; di Slice 1 cukup letakkan `Navbar` dan `Footer` secara modular agar mudah dipindah ke `(public)/layout.tsx` di Slice 5.)*

#### C. Navbar (`src/components/layout/Navbar.tsx` & `MobileNavDrawer.tsx`)
Mengikuti `copy.md` (section Navbar) & `design.md` (Section 7A & 9):
- Sticky top (`position: sticky; top: 0; z-index: 40;`), tinggi `64px`, background `#F6EDD9`, border bottom `1px solid #DDD0B8`.
- **Kiri:** Link `/` berisi logo `/assets/logo/horizontal/nikahiya-horizontal-terracotta-no-bg.svg` (tinggi logo ~`28px–32px`, rasio asli terjaga, padding/clearspace cukup, `alt="Nikahiya.id"`).
- **Tengah (Desktop `md:` / `>= 768px`):** Tepat 4 link: `Beranda`, `Produk`, `Cara Order`, `FAQ`.
- **Kanan (Desktop `>= 768px`):** Tepat 1 link: `Kontak` mengarah ke `/#footer` (scroll ke footer).
- **Larangan keras:** Tidak boleh ada menu `Katalog`, `Harga`, tombol `Order Sekarang`, atau tombol tambahan lain di navbar.
- **Mobile (`< 768px`, teruji di `360px`):**
  - Logo kiri + tombol hamburger kanan (minimal `44×44px`, `type="button"`, `aria-expanded`, `aria-controls="mobile-nav-drawer"`, `aria-label="Buka menu navigasi"` / `"Tutup menu navigasi"`).
  - `MobileNavDrawer`: panel/sheet berlatar `#F6EDD9` dengan border/hairline `#DDD0B8`, menampilkan ke-5 item (`Beranda`, `Produk`, `Cara Order`, `FAQ`, `Kontak`), setiap item punya tinggi klik `>= 44px`, otomatis tertutup saat link dipilih atau tombol `Escape` ditekan.

#### D. Footer (`src/components/layout/Footer.tsx`)
Mengikuti `copy.md` (section Footer) & `design.md` (Section 5 & 7):
- `<footer id="footer">` berlatar `#2B140E` (`var(--color-surface-dark)`), teks utama `#F6EDD9`, teks sekunder `#E6BFA9`.
- Grid responsif: 1 kolom rapi di `360px`, multi-kolom terstruktur di `>= 768px`/`1024px`.
- Isi wajib persis:
  1. **Logo & Tagline:** `/assets/logo/horizontal/nikahiya-horizontal-cream-no-bg.svg` + `"Disambut Sebelum Datang."`
  2. **Navigasi:** `Beranda`, `Produk`, `Cara Order`, `FAQ`
  3. **Kontak Lengkap:**
     - `WhatsApp: 0877-2314-3269`
     - `Gmail: nikahiya.id@gmail.com`
     - `Instagram: @nikahiya.id`
     - `Facebook: Nikahiya ID`
     - `Threads: @nikahiya.id`
  4. **Catatan Pembayaran:** `Pembayaran via QRIS`
  5. **Baris Terakhir:** `Copyright Nikahiya.id`
- **Larangan keras:** Jangan menambahkan Clicky, nomor rekening, DP, atau alamat fisik fiktif.

#### E. Shell Smoke Page (`src/app/page.tsx`)
- **Bukan** Landing Page penuh (konten Hero, Katalog, FAQ, dll. ada di Slice 3).
- Sediakan halaman placeholder tipis berlatar `#F6EDD9` dengan anchor id `#beranda`, `#produk`, `#cara-order`, `#faq` serta contoh ringkas hirarki tipografi & swatch token (atau teks placeholder status persiapan Fase 1) sehingga Model C dapat memverifikasi:
  - Klik `Kontak` di navbar benar-benar scroll ke `#footer`,
  - Klik link navbar (`Beranda`, `Produk`, `Cara Order`, `FAQ`) tidak error,
  - Tampilan `360px` & `1280px` bebas overflow horizontal,
  - Font & token warna aktif dengan kontras sesuai `design.md`.

---

### 2.8 Pembaruan `README.md` (dan `AGENTS.md`)

1. Perbarui `README.md`:
   - Status project: `Fase 1 — Slice 1 (Bootstrap Next.js + TypeScript, Design Tokens, Font & Layout Shell)`
   - Tambahkan bagian **Menjalankan Secara Lokal**:
     - Prasyarat Node.js (`>= 20`) & npm
     - `cp .env.example .env.local`
     - `npm install`
     - `npm run dev` (`http://localhost:3000`)
     - Perintah kualitas: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`
   - Perbarui peta struktur direktori (`public/assets/...`, `public/favicon.ico`, `src/app/`, `src/components/layout/`, `src/config/site.ts`, `src/styles/tokens.css`, `.agents/docs/`, `.agents/issues/`).
   - Pertahankan bagian Batasan Scope & Workflow Multi-Model secara akurat.
2. Perbarui tautan aset QRIS di `AGENTS.md` (Rule 3) dari `assets/images/qris-nikahiya.jpg` menjadi `public/assets/images/qris-nikahiya.jpg` agar konsisten pasca migrasi aset.

---

## 3. Acceptance Criteria (Definisi Selesai)

Slice 1 dinyatakan **LOLOS** apabila seluruh poin berikut terpenuhi:

- [ ] **AC-01 (Bootstrap & Build):** `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build` semuanya lulus (exit code `0`) tanpa error.
- [ ] **AC-02 (`.gitignore` & `.env.example`):** `.wrangler/` & `.dev.vars` sudah dihapus dari `.gitignore`; `node_modules/`, `.next/`, `.vercel/`, `.env.local` ter-ignore; `.env.example` tersedia dengan placeholder lengkap dan **tidak** ter-ignore oleh `.gitignore`; tidak ada secret asli di file mana pun.
- [ ] **AC-03 (Migrasi Aset):** Seluruh 21 file aset berpindah ke `public/assets/` dan `assets/` lama sudah dibersihkan; `public/favicon.ico` tersedia; `public/assets/icons/site.webmanifest` valid JSON dengan path icon valid; `public/assets/images/qris-nikahiya.jpg` berukuran persis `147.401` byte (tidak dimodifikasi).
- [ ] **AC-04 (Design Tokens):** `src/styles/tokens.css` mendefinisikan seluruh 30 color tokens, radius, spacing, dan typography stacks persis sesuai `.agents/docs/design.md`. Kanvas utama adalah `#F6EDD9` (bukan `#FFFFFF`).
- [ ] **AC-05 (Font):** `Switzer`, `Plus Jakarta Sans`, dan `JetBrains Mono` terkonfigurasi dengan fallback rapi dan tidak menimbulkan error 404 saat halaman dibuka.
- [ ] **AC-06 (Navbar):** Menampilkan logo Terracotta di kiri, tepat 4 link tengah (`Beranda`, `Produk`, `Cara Order`, `FAQ`), dan tepat 1 link kanan (`Kontak` → `/#footer`). Di lebar `360px`, menu masuk ke hamburger drawer dengan touch target `>= 44×44px` dan dapat ditutup via klik link atau tombol `Escape`.
- [ ] **AC-07 (Footer):** Berlatar `#2B140E` dengan `id="footer"`, logo Cream, tagline `Disambut Sebelum Datang.`, 4 link navigasi, 5 kontak resmi persis `copy.md`, catatan `Pembayaran via QRIS`, dan `Copyright Nikahiya.id`. Tidak ada penyebutan Clicky, transfer bank, atau DP.
- [ ] **AC-08 (Metadata & SEO Dasar):** `<html lang="id">`, title, description, manifest, favicon, dan Open Graph image `/assets/images/og-social-card.png` terpasang di `src/app/layout.tsx`.
- [ ] **AC-09 (Mobile-First `360px`):** Di viewport `360×800` dan `1280×800`, tidak ada horizontal scroll (`document.documentElement.scrollWidth <= window.innerWidth`), tidak ada elemen bertumpuk/terpotong, dan klik `Kontak` menggulir ke `#footer`.
- [ ] **AC-10 (Dokumentasi & Guardrails):** `README.md` (dan path QRIS di `AGENTS.md`) sudah dibetulkan sesuai struktur aktual; tidak ada fitur Slice 2–5 yang dibuat prematur; Template 1 (`heycahya/wedding-invitation`) dan domain/DNS tidak disentuh; tidak ada `git commit`/`git push` otomatis.

---

## 4. Panduan Pengujian untuk Model C (Tester)

1. Jalankan perintah verifikasi otomatis:
   - `npm run typecheck`
   - `npm run lint`
   - `npm test`
   - `npm run build`
2. Verifikasi file & higiene repo:
   - Cek `git check-ignore .env.example` (harus kosong) dan `git check-ignore .env.local` (harus match).
   - Cek jumlah file di `public/assets/` = `21`, `public/favicon.ico` ada, `assets/` lama sudah tidak ada, ukuran `public/assets/images/qris-nikahiya.jpg` = `147.401` byte, dan JSON `public/assets/icons/site.webmanifest` valid.
   - Grep kata terlarang di `src/` & `public/assets/icons/site.webmanifest`: tidak boleh ada `clicky` (case-insensitive), nomor rekening, atau secret token.
3. Uji tampilan & interaksi di browser (`http://localhost:3000`) pada viewport **`360×800`** dan **`1280×800`**:
   - Periksa tidak ada console error / network 404 (termasuk logo SVG, favicon, manifest, font).
   - Cek hamburger menu di `360px` (buka, cek 5 link, tutup dengan `Escape`, klik `Kontak` → scroll ke `#footer`).
   - Cek `scrollWidth <= innerWidth` di kedua viewport.
4. Susun test report PASS/FAIL per AC (`AC-01` s/d `AC-10`) dan pesan update singkat untuk Mamat.
