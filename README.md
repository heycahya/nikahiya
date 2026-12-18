# web-nikahiya

Situs utama **Nikahiya.id** — landing page, katalog template undangan digital, checkout & pembayaran QRIS di web, serta dashboard admin.

## Spesifikasi Project

- **Domain target:** `nikahiya.my.id` (belum disambungkan)
- **Tech stack:** Next.js (App Router) + TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage), Vercel (deploy dari branch `main`)
- **Repositori:** `heycahya/nikahiya` (`main`)
- **Status saat ini:** Fase 1 — Slice 1 (Bootstrap Next.js + TypeScript, Design Tokens, Font & Layout Shell)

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
- **`src/`:**
  - `app/` — `layout.tsx` (metadata, fonts, shell), `globals.css`, `page.tsx`
  - `components/layout/` — `Navbar.tsx`, `MobileNavDrawer.tsx`, `Footer.tsx`, beserta unit tests
  - `config/site.ts` — Konstanta brand, link navigasi, 5 kontak resmi, dan helper WhatsApp
  - `styles/tokens.css` — Seluruh design tokens dari `.agents/docs/design.md`
  - `test/setup.ts` — Konfigurasi Vitest + Testing Library

## Batasan Scope

- Mengacu penuh pada `.agents/docs/prd.md`, `.agents/docs/copy.md`, dan `.agents/docs/design.md`.
- Template 1 pada repo `heycahya/wedding-invitation` (`01-azure-modern`) tidak dimodifikasi dari repo ini.
