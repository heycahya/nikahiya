# web-nikahiya

Website utama **Nikahiya.id** untuk katalog tema undangan digital, checkout & pembayaran QRIS, tracking order, dan dashboard admin.

## Tech Stack

- Next.js (App Router) & TypeScript
- Tailwind CSS v4
- Supabase (Postgres, Auth, Storage)
- Motion

## Menjalankan Secara Lokal

Prasyarat: **Node.js >= 20** dan **npm**.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Isi variabel environment di `.env.local` sesuai project Supabase kamu, lalu buka `http://localhost:3000`.

## Scripts

```bash
npm run dev        # Jalankan server development
npm run build      # Build produksi
npm run start      # Jalankan hasil build produksi
npm run lint       # Cek ESLint
npm run typecheck  # Cek TypeScript
npm test           # Jalankan unit test (Vitest)
```

## Database

Panduan setup migrasi SQL dan konfigurasi awal Supabase tersedia di [supabase/README.md](supabase/README.md).

## Struktur Folder

- `public/`: Aset statis (logo, icon, favicon, gambar produk, dan QRIS)
- `src/app/`: Halaman publik, checkout, tracking order, dashboard `/admin`, dan API routes
- `src/components/`: Komponen UI, layout, landing page, checkout, order, dan admin
- `src/config/`: Konstanta konfigurasi situs dan kontak
- `src/lib/`: Helper domain, layanan data, auth admin, dan client Supabase
- `src/styles/`: Design tokens
- `src/types/`: Definisi tipe TypeScript
- `supabase/`: Migrasi SQL dan seed data awal
