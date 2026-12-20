# web-nikahiya

Situs utama **Nikahiya.id** — landing page, katalog template undangan digital, checkout & pembayaran QRIS di web, serta dashboard admin.

## Spesifikasi Project

- **Domain target:** `nikahiya.my.id` (belum disambungkan)
- **Tech stack:** Next.js (App Router) + TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage), Vercel (deploy dari branch `main`)
- **Repositori:** `heycahya/nikahiya` (`main`)
- **Status saat ini:** Fase 1 — Slice 5 (MVP Lengkap: Landing, Katalog, Checkout 3 Langkah, QRIS, Tracking, Invoice PDF, Testimoni & Dashboard Admin 11 Menu)

## Menjalankan Secara Lokal

Prasyarat: **Node.js `>= 20`** dan **npm**.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Buka `http://localhost:3000`.

### Perintah Kualitas

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Dokumentasi (`.agents/docs/`) & Issues (`.agents/issues/`)

- `prd.md` — PRD v1.0 Final (spesifikasi produk, aturan bisnis, alur, skema data, panduan agent)
- `copy.md` — Copywriting & label UI resmi Nikahiya.id v1.0 Final
- `design.md` — Panduan desain UI v1.0 (adopsi sistem editorial `claude` VoltAgent + Brand Guidelines Nikahiya)
- `.agents/issues/` — Daftar issue perencanaan bertahap dari Planner (Model A) yang disinkronkan ke GitHub Issues `heycahya/nikahiya`

## Struktur Project

- **`public/`:**
  - `favicon.ico`
  - `fonts/` — Self-hosted `Switzer-*.woff2` (400, 500, 600, 700)
  - `assets/icons/` — favicon SVG/PNG, `apple-touch-icon.png`, `icon-{192,512}.png`, `site.webmanifest`
  - `assets/images/` — `og-social-card.png` (1200×630), `qris-nikahiya.jpg` (`NIKAHIYA ID, Service`, `NMID: ID1026564194599`)
  - `assets/logo/{symbol,horizontal,stacked}/` — 10 file SVG transparan resmi
- **`supabase/`:**
  - `migrations/` — `0001_initial_schema.sql`, `0002_storage_and_rls.sql`, `0003_functions_and_views.sql`
  - `seed.sql` — 1 theme awal (`Azure Modern`) dan `site_settings` default (`Rp219.000`, tanpa promo aktif/dummy)
  - `README.md` — panduan setup migrasi dan akun admin tunggal di Supabase
- **`src/`:**
  - `middleware.ts` — proteksi route `/admin/*` via sesi Supabase Auth SSR
  - `app/` — `layout.tsx`, `globals.css`, `page.tsx`, `checkout/` (3 langkah), `order/[kode]/`, `api/` (publik & `/api/admin/**`), `admin/login/`, `admin/(dashboard)/` (11 menu)
  - `components/layout/` — `Navbar.tsx`, `MobileNavDrawer.tsx`, `Footer.tsx`, beserta unit tests
  - `components/landing/` — Hero, Intro, Kenapa Nikahiya, Katalog/Card, Cara Order, Testimoni, FAQ Accordion, CTA Akhir, beserta unit tests
  - `components/checkout/` — Stepper 3 langkah, form checkout + promo, countdown `1×24 jam`, kartu QRIS + upload bukti, konfirmasi order, beserta unit tests
  - `components/order/` — status pills, halaman tracking + invoice + testimoni order `Selesai`, beserta unit tests
  - `components/admin/` — `AdminShell` (sidebar/drawer 11 menu) dan 10 komponen manager + unit tests
  - `config/site.ts` — Konstanta brand, link navigasi, 5 kontak resmi, dan helper WhatsApp
  - `lib/domain/` — perhitungan harga, promo, kode order, invoice, inisial avatar, CSV aman, validasi admin, dan schema validasi Zod
  - `lib/supabase/` — env guard, client browser/server/`server-only` admin, storage helper (termasuk validasi magic bytes)
  - `lib/auth/admin.ts` — verifikasi admin tunggal terhadap tabel `admin_users`
  - `lib/services/` — settings, katalog aktif + rating, landing loader, checkout/order/upload/testimoni, generator Invoice PDF, dan `admin-dashboard.ts`
  - `types/` — tipe domain & interface row database
  - `styles/tokens.css` — Seluruh design tokens dari `.agents/docs/design.md`
  - `test/setup.ts` — Konfigurasi Vitest + Testing Library

## Batasan Scope

- Mengacu penuh pada `.agents/docs/prd.md`, `.agents/docs/copy.md`, dan `.agents/docs/design.md`.
- Template 1 pada repo `heycahya/wedding-invitation` (`01-azure-modern`) tidak dimodifikasi dari repo ini.
