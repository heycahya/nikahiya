# web-nikahiya

Situs utama **Nikahiya.id** — landing page, katalog template undangan digital, checkout & pembayaran QRIS di web, serta dashboard admin.

## Spesifikasi Project

- **Domain target:** `nikahiya.my.id` (belum disambungkan)
- **Tech stack:** Next.js + TypeScript, Supabase (Postgres, Auth, Storage), Vercel (deploy dari branch `main`)
- **Repositori:** `heycahya/nikahiya` (`main`)
- **Status saat ini:** Fase 0 — Fondasi (PRD & Copy final di `.agents/docs/`, ECC terpasang di `.agents/`, aset brand & QRIS siap)

## Dokumentasi (`.agents/docs/`) & Issues (`.agents/issues/`)

- `prd.md` — PRD v1.0 Final (spesifikasi produk, aturan bisnis, alur, skema data, panduan agent)
- `copy.md` — Copywriting & label UI resmi Nikahiya.id v1.0 Final
- `design.md` — Panduan desain UI v1.0 (adopsi sistem editorial `claude` VoltAgent + Brand Guidelines Nikahiya)
- `.agents/issues/` — Daftar issue perencanaan bertahap dari Planner (Model A) yang disinkronkan ke GitHub Issues `heycahya/nikahiya`

## Struktur & Asset Web

- **Icons & Manifest (`assets/icons/`):**
  - `favicon.ico`, `favicon.svg`, `favicon-16.png`, `favicon-32.png`, `favicon-48.png`
  - `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest`
- **Images & QRIS (`assets/images/`):**
  - `og-social-card.png` (1200×630)
  - `qris-nikahiya.jpg` — QRIS resmi `NIKAHIYA ID, Service` (`NMID: ID1026564194599`)
- **Logo SVG (`assets/logo/`):**
  - `symbol/` — `nikahiya-logo-{terracotta,cream,putih,hitam}-no-bg.svg`
  - `horizontal/` — `nikahiya-horizontal-{terracotta,cream,putih,hitam}-no-bg.svg`
  - `stacked/` — `nikahiya-stacked-{terracotta,cream}-no-bg.svg`

## Batasan Scope

- Mengacu penuh pada `.agents/docs/prd.md` dan `.agents/docs/copy.md`.
- Template 1 pada repo `heycahya/wedding-invitation` (`01-azure-modern`) tidak dimodifikasi dari repo ini.
