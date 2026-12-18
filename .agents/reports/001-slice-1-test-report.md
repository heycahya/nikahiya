# Test Report — GitHub Issue #1 (Fase 1 / Slice 1: Bootstrap, Assets, Design Tokens, Font & Layout Shell)

- **Repository:** `heycahya/nikahiya` (`/storage/emulated/0/Development/nikahiya`)
- **Issue:** `#1` ([001-slice-1-bootstrap.md](file:///storage/emulated/0/Development/nikahiya/.agents/issues/001-slice-1-bootstrap.md))
- **Role Penguji:** Model C — Tester (verifikasi tanpa mengubah kode)
- **Tanggal Uji:** 2026-12-18
- **Status Keseluruhan:** **PASS (10/10 Acceptance Criteria Lolos, 0 Bug Blocker)**

---

## 1. Ringkasan Eksekusi & Lingkungan Uji

Karena direktori workspace `/storage/emulated/0/Development/nikahiya` berada pada filesystem Android FUSE (`noexec`, menolak symlink untuk `node_modules`), pengujian build/lint/typecheck/unit test dan server produksi `next start` dijalankan pada salinan sinkron runner internal (`/data/user/0/com.agy/files/projects/nikahiya`) dengan binary SWC WASM (`NEXT_TEST_WASM_DIR="$HOME/.cache/next-swc/node_modules/@next/swc-wasm-nodejs"`), Node.js + Chromium headless ARM64.

---

## 2. Hasil Acceptance Criteria (`AC-01` s.d. `AC-10`)

| Kriteria | Ringkasan Hasil Uji | Status |
| :--- | :--- | :--- |
| **AC-01 (Bootstrap & Build)** | `npm run typecheck`, `npm run lint`, `npm test` (3 file / 5 test), dan `npm run build` semuanya exit code `0`. Output static `/` `120 B`, First Load JS `103 kB`. | **PASS** |
| **AC-02 (`.gitignore` & `.env.example`)** | `.wrangler/` & `.dev.vars` tidak ada di `.gitignore`. `git check-ignore -v` memastikan `node_modules/`, `.next/`, `.vercel/`, `.env.local` ter-ignore, sementara `.env.example` ter-negasi (`!.env.example`) dan hanya berisi placeholder tanpa secret. | **PASS** |
| **AC-03 (Migrasi Aset)** | Folder lama `assets/` sudah terhapus. `public/assets/` berisi tepat 21 file; `public/favicon.ico` (`5167` B) tersedia; `public/assets/icons/site.webmanifest` valid JSON dengan `icon-192.png` & `icon-512.png` ada dan HTTP `200`; `public/assets/images/qris-nikahiya.jpg` berukuran `147401` B dengan SHA-256 `ff2d91a1a1c9a22d3db312e92cab2378753e344c86261c1d7741006d4c4c1d48` (identik bit-per-bit dengan file QRIS asli). | **PASS** |
| **AC-04 (Design Tokens)** | Perbandingan terprogram antara `.agents/docs/design.md` dan `src/styles/tokens.css`: 30/30 color tokens cocok 100%, 7/7 radius cocok, 9/9 spacing cocok. Di Chrome live, computed background `html` & `body` adalah `rgb(246, 237, 217)` (`#F6EDD9`). | **PASS** |
| **AC-05 (Font)** | 4 file `public/fonts/Switzer-{Regular,Medium,Semibold,Bold}.woff2` valid header `wOF2` dan HTTP `200`. Di Chrome live (`document.fonts`), `switzer` (`500`, `600`, `700`), `Plus Jakarta Sans` (`400`, `500`, `600`), dan `JetBrains Mono` (`400`) termuat tanpa 404 atau console error. | **PASS** |
| **AC-06 (Navbar)** | Logo kiri horizontal terracotta SVG (`1200×360` natural), tepat 4 link tengah (`Beranda`, `Produk`, `Cara Order`, `FAQ`), dan 1 link kanan (`Kontak` → `/#footer`); tidak ada `Katalog`/`Harga`/`Order Sekarang`. Di `360×800`, tombol hamburger berukuran `44×44px`, membuka drawer `#F6EDD9` berisi 5 link (`328×44px` tiap link), menutup via `Escape`, serta menutup dan menggulir ke `#footer` saat `Kontak` diklik. | **PASS** |
| **AC-07 (Footer)** | `footer#footer` berlatar `rgb(43, 20, 14)` (`#2B140E`), menampilkan logo cream SVG, tagline `Disambut Sebelum Datang.`, 4 link navigasi, 5 kontak resmi (`WhatsApp: 0877-2314-3269`, `Gmail: nikahiya.id@gmail.com`, `Instagram: @nikahiya.id`, `Facebook: Nikahiya ID`, `Threads: @nikahiya.id`), badge `Pembayaran via QRIS`, dan `Copyright Nikahiya.id`. Nihil `clicky`, `rekening`, atau `DP`. | **PASS** |
| **AC-08 (Metadata & SEO Dasar)** | HTML `/` memuat `<html lang="id">`, title `Nikahiya.id — Disambut Sebelum Datang.`, manifest `/assets/icons/site.webmanifest`, `/favicon.ico`, dan OG image `og-social-card.png` (`1200×630`). Header keamanan HTTP: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, tanpa `X-Powered-By`. | **PASS** |
| **AC-09 (Mobile-First `360px`)** | Di viewport `360×800`: `scrollWidth === 360` (`innerWidth: 360`), `overflowingCount: 0` (kondisi tertutup maupun drawer terbuka). Di `1280×800`: `scrollWidth === 1265` (`<= 1280`), klik `Kontak` menggulir ke `#footer` (`footerInView: true`). Nihil console error, JS exception, maupun response HTTP `>= 400`. | **PASS** |
| **AC-10 (Dokumentasi & Guardrails)** | `README.md` dan `AGENTS.md` bebas referensi stale (`wrangler`, `cloudflare`, `dev.vars`, `vanilla`). Tidak ada file/route Slice 2–5 yang dibuat prematur; repo `invitation-templates` tidak tersentuh (`Nov 27 11:17`); tidak ada `git commit`/`git push`. | **PASS** |

---

## 3. Detail Bukti Eksekusi Command & Runtime

### A. Static Checks, Unit Test & Production Build

1. **`npm run typecheck`** (`tsc --noEmit`): `TYPECHECK_EXIT=0` (0 error).
2. **`npm run lint`** (`eslint .`): `LINT_EXIT=0` (0 error / 0 warning).
3. **`npm test`** (`vitest run`): `TEST_EXIT=0`
   - `src/config/__tests__/site.test.ts` — `2` tests passed
   - `src/components/layout/__tests__/Footer.test.tsx` — `1` test passed
   - `src/components/layout/__tests__/Navbar.test.tsx` — `2` tests passed
   - Total: `3` test files, `5` tests passed.
4. **`npm run build`** (`next build`): `BUILD_EXIT=0`
   - `/` (`○ Static`): `120 B` (`103 kB` First Load JS)
   - `/_not-found` (`○ Static`): `998 B` (`104 kB` First Load JS)

### B. HTTP Endpoint & Security Header Check (`next start` di `127.0.0.1:3199`)

Semua 16 route penting mengembalikan HTTP `200`:
- `/` (`text/html; charset=utf-8`, `32002` B) — `x-powered-by: null`, `x-content-type-options: nosniff`, `referrer-policy: strict-origin-when-cross-origin`, `x-frame-options: DENY`
- `/favicon.ico` (`5167` B), `/assets/icons/site.webmanifest` (`447` B), `/assets/icons/favicon.svg` (`3341` B), `/assets/icons/favicon-32.png` (`1668` B), `/assets/icons/apple-touch-icon.png` (`8217` B), `/assets/icons/icon-192.png` (`8906` B), `/assets/icons/icon-512.png` (`25118` B)
- `/assets/images/og-social-card.png` (`27239` B, `1200×630`)
- `/assets/images/qris-nikahiya.jpg` (`147401` B, SHA-256 identik dengan file upload resmi)
- `/assets/logo/horizontal/nikahiya-horizontal-{terracotta,cream}-no-bg.svg` (`5863` B masing-masing)
- `/fonts/Switzer-{Regular,Medium,Semibold,Bold}.woff2` (`16728`, `19564`, `19640`, `19432` B)

### C. Browser Headless Chrome CDP (`360×800` & `1280×800`)

- **Mobile `360×800`:**
  - `scrollWidth: 360`, `innerWidth: 360`, `overflowingCount: 0`
  - `h1` font: `switzer` (`32px`), `body` font: `Plus Jakarta Sans`, `mono` font: `JetBrains Mono`
  - Logo header ter-render `106.66×32px`, logo footer `120×36px` (`complete: true`, `naturalWidth: 1200`)
  - Hamburger button `44×44px` → klik membuka `#mobile-nav-drawer` (`360×261px`, latar `#F6EDD9`) dengan 5 link masing-masing `328×44px` → `Escape` menutup drawer → klik `Kontak` menutup drawer dan scroll ke `scrollY: 1292` (`footerInView: true`).
- **Desktop `1280×800`:**
  - `scrollWidth: 1265`, `innerWidth: 1280`, tombol hamburger `display: none`, nav desktop `display: flex`, `h1` font size `48px`
  - 4 link tengah + 1 link `Kontak` (`height: 44px`), klik `Kontak` scroll ke `scrollY: 595` (`footerInView: true`)
  - Loaded fonts: `switzer` (`500`, `600`, `700`), `Plus Jakarta Sans` (`400`, `500`, `600`), `JetBrains Mono` (`400`)
  - Network error (`>= 400`): `0`, loading failed: `0`, console error: `0`, runtime exception: `0`.

---

## 4. Bug & Catatan Non-Blocking

- **Bug Blocker / Kegagalan AC:** **Tidak ditemukan (0 bug).**
- **Catatan Non-Blocking (untuk diketahui Mamat & Cahya, tidak menghalangi lolosnya Slice 1):**
  1. **Link Facebook di Footer (`href: null`):** Kontak `Facebook: Nikahiya ID` sengaja dirender sebagai teks statis (bukan tautan `<a>`) di [src/config/site.ts](file:///storage/emulated/0/Development/nikahiya/src/config/site.ts#L83-L88) karena belum ada URL halaman Facebook resmi di `copy.md`. Bisa diberi `href` nanti bila URL resminya sudah tersedia.
  2. **Tinggi Header `65px` (`64px` + `1px` border):** Elemen `<header>` di `Navbar.tsx` memiliki wrapper dalam `h-16` (`64px`) plus `border-b` `1px`, sehingga tinggi box total `<header>` terukur `65px`. Visual tetap bersih dan rapi; bila ingin persis `64px` total cukup pakai `box-sizing` tinggi di `<header>`, namun tidak wajib.
  3. **Token `--color-mono-dark` / `--color-mono-light` & Tap Target Link Kontak Footer:** Kedua token warna tersedia di `src/styles/tokens.css` namun belum dipetakan di `@theme inline` `src/app/globals.css` (bisa ditambahkan bila dibutuhkan sebagai utility Tailwind di slice berikut). Selain itu, link kontak teks di Footer (`WhatsApp`, `Gmail`, `Instagram`, `Threads`) memakai tinggi baris inline (sedangkan link Navigasi di Footer & seluruh link Navbar sudah `min-h-[44px]`).
  4. **Lingkungan Android Runner:** `npm run build` di runner internal membutuhkan `NEXT_TEST_WASM_DIR` untuk fallback `@next/swc-wasm-nodejs`; saat CI/Vercel Linux x64/ARM64 nanti tetap disarankan jalankan `npm ci && npm run build` bersih sekali di pipeline normal.
