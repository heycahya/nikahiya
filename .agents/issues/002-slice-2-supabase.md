# Issue 002 — [Fase 1 / Slice 2] Supabase Schema, RLS, Storage, Auth Admin & Core Pricing/Order/Invoice Logic

- **Fase:** Fase 1 — MVP (`Slice 2 dari 5`)
- **Repo:** `heycahya/nikahiya` (branch `main`)
- **Peran Eksekutor:** Model B (Builder) → diverifikasi Model C (Tester) → perbaikan bug (jika ada) oleh Model D (Fixer)
- **Prasyarat:** Issue #1 (Slice 1) selesai (`commit 75e777b` di `main`)
- **Sumber Acuan Tunggal:**
  - `.agents/docs/prd.md` (`v1.0 Final` — khususnya Section 4, 5, 5.1–5.5, 6 F-06/F-17/F-18/F-19/F-23/F-26/F-28/F-29/F-34, Section 7 NFR-03/05/09/10, Section 8.1, Section 12)
  - `.agents/docs/copy.md` (`v1.0 Final` — Aturan Copy, Checkout/Pembayaran/Invoice, Pesan Status, Dashboard labels)
  - `.agents/docs/design.md` (`v1.0` — Color tokens semantic status & Auth form styling)
  - `AGENTS.md`

---

## 1. Tujuan Slice 2

Membangun seluruh **fondasi backend data, keamanan akses, dan business engine inti Nikahiya.id** di atas Next.js + TypeScript + Supabase gratis tanpa mencampur UI halaman publik Slice 3–4 maupun 11 menu dashboard penuh Slice 5:

1. **Skema Database Supabase Postgres** (`supabase/migrations/`) persis mengacu PRD Section 8.1 (`templates`, `customers`, `promo_codes`, `orders`, `payments`, `invoices`, `testimonials`, `site_settings`) plus tabel pendukung wajib audit/integritas (`admin_users`, `order_sequences`, `order_status_logs`).
2. **Keamanan & RLS (Row Level Security) + Private Storage:** Mengunci semua data PII pelanggan, bukti bayar, dan keuangan agar tidak dapat dibaca secara publik lewat Supabase Anon Key, membatasi akses tulis hanya ke admin tunggal terautentikasi atau server-side logic tervalidasi, serta menyiapkan bucket Storage (`template-covers`, `site-assets`, dan bucket **privat** `payment-proofs`).
3. **Stored Procedures / Postgres Functions & Views:** Transaksi atomik pembuatan order + kuota promo + kode order `NKH-YYYY-NNNN` + invoice `INV/NKH-YYYY-NNNN`, auto-cancel order lewat batas bayar `1x24 jam` + pengembalian kuota promo (`BR-10`, `F-34`), reaktivasi order batal, verifikasi pembayaran, agregasi rating card dari testimoni `disetujui` (`F-28`), dan view publik bebas PII untuk landing page.
4. **Seed Data Awal Bersih:** Hanya **1 template (`Azure Modern` / `01-azure-modern`)** dan `site_settings` default (`harga_normal = 219000`, `campaign_aktif_id = null`, QRIS aset resmi) — **nol** seed order fiktif, **nol** promo aktif, **nol** testimoni contoh.
5. **Core Domain Logic TypeScript (`src/lib/domain/`):** Single source of truth untuk perhitungan harga global (`Rp219.000`), validasi promo (nominal/persen/periode/kuota/kode), generator kode order & nomor invoice (`Asia/Jakarta`), perhitungan batas bayar `1x24 jam` & masa aktif undangan `1 tahun`, normalisasi nomor WhatsApp, transisi status resmi, dan validasi schema input checkout & testimoni.
6. **Supabase Clients & Fondasi Auth Admin (`src/lib/supabase/`, `src/lib/auth/`, `src/middleware.ts`, `/admin/login`):** Client browser, server SSR (`cookies()`), server-only `service_role` admin client, proteksi route `/admin/*` via middleware + verifikasi `supabase.auth.getUser()` + `admin_users`, serta halaman `/admin/login` minimal (tanpa form registrasi) untuk verifikasi login admin tunggal.

### In Scope (Wajib Dikerjakan di Slice 2)
1. Instalasi dependensi inti Supabase & validasi boundary: `@supabase/supabase-js`, `@supabase/ssr`, `server-only`, `zod`.
2. Migrasi SQL terstruktur di `supabase/migrations/` dan `supabase/seed.sql` + `supabase/README.md` (panduan migrasi & setup akun admin tunggal di Supabase).
3. Definisi tipe TypeScript & enum/label resmi (`src/types/database.ts`, `src/types/domain.ts`) sesuai `copy.md` dan `prd.md`.
4. Core pricing, promo, order, status transitions, dan invoice engine (`src/lib/domain/pricing.ts`, `src/lib/domain/order.ts`, `src/lib/domain/invoice.ts`) beserta validasi `zod`.
5. Integrasi Supabase (`src/lib/supabase/{env,client,server,admin,storage}.ts`) dan repository/service server-side (`src/lib/services/{settings,templates,orders}.ts`).
6. Fondasi Single-Admin Auth: `src/lib/auth/admin.ts`, `src/middleware.ts`, `/admin/login` (`src/app/admin/login/page.tsx` + Server Actions login/logout), dan `/admin` guard placeholder sementara (`src/app/admin/page.tsx`).
7. Unit test komprehensif (`Vitest`, target coverage `>= 80%` pada modul `src/lib/domain/`, `src/lib/supabase/env`, `src/lib/auth/`) tanpa bergantung pada koneksi live Supabase.

### Out of Scope (DILARANG Dikerjakan di Slice 2)
- Konten penuh Landing Page (Hero mockup HP, Kenapa Nikahiya, Katalog Grid, Cara Order, Section Testimoni, FAQ Accordion, CTA Akhir) *(masuk Slice 3)*.
- Halaman & alur UI Checkout 3 Langkah (`/checkout`), halaman pembayaran QRIS, halaman tracking `/order/[kode]`, export PDF invoice, dan form isi testimoni pelanggan *(masuk Slice 4)*.
- 11 menu kerja Dashboard Admin (`Ringkasan`, `Order`, `Pembayaran`, `Produk`, `Promo / Campaign`, `Pelanggan`, `Invoice`, `Keuangan`, `Testimoni`, `Konten & Harga`, `Pengaturan`) *(masuk Slice 5)*.
- Penambahan payment gateway (`Midtrans`/`Xendit`), metode transfer bank / rekening, sistem DP/cicilan, registrasi/login pelanggan, atau seed data dummy order/testimoni/promo.
- Perubahan pada repo `heycahya/wedding-invitation` (`01-azure-modern`), penyambungan domain `nikahiya.my.id`, atau pemasangan Clicky.
- **`git commit` dan `git push` dilarang dilakukan tanpa perintah eksplisit dari Cahya.**

---

## 2. Spesifikasi Teknis Low-Level

### 2.1 Dependensi & Struktur Direktori Target

1. **Dependensi baru (`package.json` `dependencies`):**
   - `@supabase/supabase-js` (SDK resmi Postgres/Auth/Storage)
   - `@supabase/ssr` (integrasi cookie Next.js App Router untuk Auth SSR & middleware)
   - `server-only` (mencegah module `admin.ts` / `SERVICE_ROLE_KEY` terbawa ke bundle browser saat build)
   - `zod` (validasi ketat payload checkout, promo, upload metadata, testimoni, dan auth)
   - *(Tetap nol layanan berbayar dan nol UI library tambahan.)*

2. **Peta File Target Slice 2:**
   ```text
   ├── supabase/
   │   ├── README.md
   │   ├── migrations/
   │   │   ├── 0001_initial_schema.sql      # Tabel, constraints, index, sequence, triggers
   │   │   ├── 0002_storage_and_rls.sql     # Helper is_admin(), RLS seluruh tabel, buckets & storage RLS
   │   │   └── 0003_functions_and_views.sql # RPC atomik order/promo/cancel/verify & views bebas PII
   │   └── seed.sql                         # 1 template (Azure Modern) + site_settings default (Rp219.000)
   ├── src/
   │   ├── middleware.ts                    # Proteksi rute /admin/* (redirect ke /admin/login)
   │   ├── app/
   │   │   └── admin/
   │   │       ├── page.tsx                 # Placeholder terproteksi (hanya verifikasi auth guard; UI penuh di Slice 5)
   │   │       └── login/
   │   │           ├── page.tsx             # Form login admin tunggal (mobile-first 360px, tanpa link register)
   │   │           ├── actions.ts           # Server actions signInAdmin / signOutAdmin
   │   │           └── __tests__/
   │   │               └── LoginPage.test.tsx
   │   ├── types/
   │   │   ├── domain.ts                    # Enum status, label copy.md, transition maps, DTO
   │   │   └── database.ts                  # Typed row interfaces matching 0001_initial_schema.sql
   │   └── lib/
   │       ├── domain/
   │       │   ├── pricing.ts               # Rp219.000 format, validasi promo, hitung total, pembulatan rating 0.5
   │       │   ├── order.ts                 # Kode NKH-YYYY-NNNN, INV/, batas bayar 1x24j, aktif 1th, normalisasi WA, zod schemas
   │       │   ├── invoice.ts               # Builder snapshot invoice & pesan WA admin
   │       │   └── __tests__/
   │       │       ├── pricing.test.ts
   │       │       ├── order.test.ts
   │       │       └── invoice.test.ts
   │       ├── supabase/
   │       │   ├── env.ts                   # Parser & guard env vars (client vs server-only)
   │       │   ├── client.ts                # createBrowserClient
   │       │   ├── server.ts                # createServerClient (async cookies Next.js 15)
   │       │   ├── admin.ts                 # createAdminClient ("server-only" + SUPABASE_SERVICE_ROLE_KEY)
   │       │   ├── storage.ts               # Upload path builder, MIME/size validator, signed URL helper
   │       │   └── __tests__/
   │       │       ├── env.test.ts
   │       │       └── storage.test.ts
   │       ├── auth/
   │       │   ├── admin.ts                 # getAuthenticatedAdmin(), requireAdminUser(), cek admin_users
   │       │   └── __tests__/
   │       │       └── admin.test.ts
   │       └── services/
   │           ├── settings.ts              # Read global price, active campaign summary, public settings
   │           ├── templates.ts             # Read active catalog + computed rating dari approved_testimonials
   │           └── orders.ts                # Wrapper server RPC createOrder, getOrderTracking, lazy auto-cancel
   ```

---

### 2.2 Skema Database Supabase (`supabase/migrations/0001_initial_schema.sql`)

Gunakan timezone default operasi bisnis `Asia/Jakarta` untuk perhitungan tahun kalender kode order. Semua kolom memakai nama konsisten dengan **PRD Section 8.1**:

1. **Extension:**
   - `CREATE EXTENSION IF NOT EXISTS "pgcrypto";`

2. **Tabel `public.admin_users`:**
   - `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
   - `email text NOT NULL UNIQUE`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`

3. **Tabel `public.templates`:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `nama text NOT NULL`
   - `slug text NOT NULL UNIQUE`
   - `kategori text NOT NULL DEFAULT 'Undangan Digital Web'`
   - `deskripsi text NOT NULL DEFAULT ''`
   - `gambar_preview text NOT NULL`
   - `link_demo text NOT NULL`
   - `fitur jsonb NOT NULL DEFAULT '[]'::jsonb`
   - `badge text` *(nullable — `NULL` berarti badge tidak dirender)*
   - `status_aktif boolean NOT NULL DEFAULT true`
   - `urutan_tampil integer NOT NULL DEFAULT 0`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
   - `diubah_pada timestamptz NOT NULL DEFAULT now()`
   - *Tidak ada kolom `harga` atau kolom `rating` statis di tabel ini (`BR-01`, `F-28`).*

4. **Tabel `public.customers`:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `nama text NOT NULL CHECK (char_length(trim(nama)) > 0)`
   - `nomor_whatsapp text NOT NULL CHECK (char_length(trim(nomor_whatsapp)) >= 8)`
   - `nomor_whatsapp_normalized text NOT NULL` *(format digit internasional tanpa `+`, mis. `6287723143269`)*
   - `email text NOT NULL`
   - `sumber_order text NOT NULL DEFAULT 'web' CHECK (sumber_order IN ('web', 'manual_whatsapp'))`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
   - `diubah_pada timestamptz NOT NULL DEFAULT now()`
   - Index: `(nomor_whatsapp_normalized)`, `(lower(email))`.

5. **Tabel `public.promo_codes`:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `nama_campaign text NOT NULL`
   - `kode text` *(nullable; gunakan `CREATE UNIQUE INDEX promo_codes_kode_upper_uidx ON public.promo_codes (upper(trim(kode))) WHERE kode IS NOT NULL;` agar unik case-insensitive)*
   - `deskripsi text NOT NULL DEFAULT ''`
   - `jenis_potongan text NOT NULL CHECK (jenis_potongan IN ('nominal', 'persen'))`
   - `nilai_potongan integer NOT NULL CHECK (nilai_potongan > 0 AND (jenis_potongan <> 'persen' OR nilai_potongan <= 100))`
   - `kuota integer CHECK (kuota IS NULL OR kuota > 0)`
   - `kuota_terpakai integer NOT NULL DEFAULT 0 CHECK (kuota_terpakai >= 0 AND (kuota IS NULL OR kuota_terpakai <= kuota))`
   - `berlaku_dari timestamptz NOT NULL`
   - `berlaku_sampai timestamptz NOT NULL CHECK (berlaku_sampai >= berlaku_dari)`
   - `status_aktif boolean NOT NULL DEFAULT false` *(BR-02)*
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
   - `diubah_pada timestamptz NOT NULL DEFAULT now()`

6. **Tabel `public.order_sequences`:**
   - `tahun integer PRIMARY KEY`
   - `last_seq integer NOT NULL DEFAULT 0 CHECK (last_seq >= 0)`
   - Memastikan penomoran `NKH-YYYY-0001` atomik, unik, dan terus naik tanpa pernah dipakai ulang meskipun order batal (PRD Section 5.5).

7. **Tabel `public.orders`:**
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `kode_order text NOT NULL UNIQUE` *(pola `^NKH-\d{4}-\d{4,}$`)*
   - `tracking_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex')` *(token rahasia 32-char hex agar link `/order/[kode]?token=...` tidak bisa ditebak via enumerasi kode berurutan `NFR-09` & `Sec 5.3`)*
   - `customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT`
   - `template_id uuid NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT`
   - `nama_mempelai_wanita text NOT NULL`
   - `nama_mempelai_pria text NOT NULL`
   - `tanggal_acara date NOT NULL`
   - `harga_awal integer NOT NULL CHECK (harga_awal >= 0)`
   - `promo_code_id uuid REFERENCES public.promo_codes(id) ON DELETE SET NULL`
   - `potongan_promo integer NOT NULL DEFAULT 0 CHECK (potongan_promo >= 0)`
   - `total_harga integer NOT NULL CHECK (total_harga >= 0 AND total_harga = harga_awal)`
   - `total_bayar integer NOT NULL CHECK (total_bayar >= 0 AND total_bayar = total_harga - potongan_promo)` *(NFR-10)*
   - `status_order text NOT NULL DEFAULT 'baru' CHECK (status_order IN ('baru', 'dikerjakan', 'revisi', 'selesai', 'batal'))`
   - `status_pembayaran text NOT NULL DEFAULT 'menunggu_pembayaran' CHECK (status_pembayaran IN ('menunggu_pembayaran', 'bukti_diunggah', 'lunas_terverifikasi', 'bukti_ditolak'))`
   - `batas_bayar timestamptz NOT NULL DEFAULT (now() + interval '24 hours')` *(BR-10)*
   - `catatan_pelanggan text NOT NULL DEFAULT ''`
   - `catatan_admin text NOT NULL DEFAULT ''`
   - `selesai_pada timestamptz`
   - `link_undangan_final text`
   - `link_aktif_sampai date` *(BR-16: default `tanggal_acara + interval '1 year'`)*
   - `link_nonaktif_pada timestamptz`
   - `dibatalkan_pada timestamptz`
   - `alasan_batal text`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
   - `diubah_pada timestamptz NOT NULL DEFAULT now()`
   - Index: `(status_order, status_pembayaran)`, `(batas_bayar) WHERE status_order = 'baru'`, `(customer_id)`, `(dibuat_pada DESC)`.

8. **Tabel `public.order_status_logs`:** *(PRD Sec 5.1: "Setiap perubahan status tercatat waktunya, supaya riwayat order bisa ditelusuri dari dashboard")*
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE`
   - `jenis text NOT NULL CHECK (jenis IN ('status_order', 'status_pembayaran'))`
   - `dari_status text`
   - `ke_status text NOT NULL`
   - `diubah_oleh text NOT NULL CHECK (diubah_oleh IN ('sistem', 'pelanggan', 'admin'))`
   - `catatan text NOT NULL DEFAULT ''`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`

9. **Tabel `public.payments`:** *(BR-08, BR-11, BR-14, F-18)*
   - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
   - `order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE`
   - `nominal integer NOT NULL CHECK (nominal >= 0)`
   - `metode text NOT NULL DEFAULT 'QRIS' CHECK (metode = 'QRIS')` *(dikunci hanya QRIS, dilarang transfer/DP/gateway)*
   - `bukti_bayar_url text` *(menyimpan object path privat di bucket `payment-proofs`, mis. `NKH-2027-0001/proof-xxx.jpg`)*
   - `status_verifikasi text NOT NULL DEFAULT 'menunggu' CHECK (status_verifikasi IN ('menunggu', 'terverifikasi', 'ditolak'))`
   - `diverifikasi_pada timestamptz`
   - `catatan_admin text NOT NULL DEFAULT ''`
   - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
   - `diubah_pada timestamptz NOT NULL DEFAULT now()`
   - Index unik parsial: hanya boleh ada maksimal 1 payment `terverifikasi` per `order_id` (`CREATE UNIQUE INDEX payments_one_verified_per_order_uidx ON public.payments (order_id) WHERE status_verifikasi = 'terverifikasi';`).

10. **Tabel `public.invoices`:** *(PRD Sec 5.5, 8.1, BR-13, F-19)*
    - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
    - `nomor_invoice text NOT NULL UNIQUE` *(format `INV/NKH-YYYY-NNNN`)*
    - `order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT`
    - `payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL`
    - `nama_pelanggan text NOT NULL`
    - `template text NOT NULL`
    - `harga integer NOT NULL CHECK (harga >= 0)`
    - `potongan_promo integer NOT NULL DEFAULT 0 CHECK (potongan_promo >= 0)`
    - `total_bayar integer NOT NULL CHECK (total_bayar >= 0 AND total_bayar = harga - potongan_promo)`
    - `status_bayar text NOT NULL DEFAULT 'menunggu_pembayaran' CHECK (status_bayar IN ('menunggu_pembayaran', 'bukti_diunggah', 'lunas_terverifikasi', 'bukti_ditolak'))`
    - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
    - **Trigger Immutability:** `BEFORE UPDATE` pada `invoices` memblokir perubahan pada `nomor_invoice`, `order_id`, `nama_pelanggan`, `template`, `harga`, `potongan_promo`, `total_bayar`, `dibuat_pada`. Hanya `status_bayar` dan `payment_id` yang dapat diperbarui.

11. **Tabel `public.testimonials`:** *(PRD Sec 5.3, 8.1, BR-17..BR-21)*
    - `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`
    - `order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT` *(1 testimoni per order)*
    - `customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT`
    - `template_id uuid NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT`
    - `rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5)`
    - `ulasan text NOT NULL CHECK (char_length(trim(ulasan)) BETWEEN 1 AND 300)`
    - `nama_tampilan text NOT NULL CHECK (char_length(trim(nama_tampilan)) BETWEEN 1 AND 80)`
    - `status_moderasi text NOT NULL DEFAULT 'menunggu_persetujuan' CHECK (status_moderasi IN ('menunggu_persetujuan', 'disetujui', 'ditolak', 'disembunyikan'))`
    - `urutan_tampil integer NOT NULL DEFAULT 0`
    - `dimoderasi_pada timestamptz`
    - `dibuat_pada timestamptz NOT NULL DEFAULT now()`
    - `diubah_pada timestamptz NOT NULL DEFAULT now()`
    - **Trigger Validasi PRD BR-17 & BR-18:**
      - `BEFORE INSERT`: cek `orders.status_order = 'selesai'` dan `customer_id` + `template_id` cocok dengan row order; jika tidak, `RAISE EXCEPTION`.
      - `BEFORE UPDATE`:
        - Jika bukan `service_role` & bukan pelanggan selama `OLD.status_moderasi = 'menunggu_persetujuan'`, atau jika updater adalah admin (`public.is_admin()`) namun mencoba mengubah `OLD.rating` atau `OLD.ulasan`, `RAISE EXCEPTION 'BR-18: Rating dan ulasan testimoni tidak boleh diubah oleh admin'`.
        - Bila `OLD.status_moderasi <> 'menunggu_persetujuan'`, blokir perubahan `rating`, `ulasan`, dan `nama_tampilan`.

12. **Tabel `public.site_settings`:**
    - `kunci text PRIMARY KEY`
    - `nilai jsonb NOT NULL`
    - `diubah_pada timestamptz NOT NULL DEFAULT now()`
    - Kunci resmi (`PRD 8.1`): `harga_normal`, `campaign_aktif_id`, `nomor_whatsapp_order`, `qris_image_url`, `petunjuk_pembayaran`, `kontak_footer`, `teks_faq`, `teks_landing`.

13. **Trigger `diubah_pada` otomatis:** Terpasang pada tabel yang memiliki kolom `diubah_pada` (`templates`, `customers`, `promo_codes`, `orders`, `payments`, `testimonials`, `site_settings`).

---

### 2.3 RLS Policies & Storage Buckets (`supabase/migrations/0002_storage_and_rls.sql`)

Prinsip keamanan **NFR-05 & NFR-09**: `ENABLE ROW LEVEL SECURITY` wajib aktif di **seluruh 11 tabel** pada schema `public`.

1. **Fungsi Auth Admin SQL:**
   ```sql
   CREATE OR REPLACE FUNCTION public.is_admin()
   RETURNS boolean
   LANGUAGE sql
   STABLE
   SECURITY DEFINER
   SET search_path = public
   AS $$
     SELECT EXISTS (
       SELECT 1
       FROM public.admin_users
       WHERE user_id = auth.uid()
     );
   $$;
   ```
2. **Matriks Policy per Tabel (Prinsip Least Privilege):**
   - `admin_users`: **Nol policy untuk `anon`/`authenticated`** (hanya `service_role` & `SECURITY DEFINER` `is_admin()`).
   - `templates`: `SELECT` untuk `anon`/`authenticated` HANYA jika `status_aktif = true`; full access (`ALL`) untuk `public.is_admin()`.
   - `site_settings`: `SELECT` untuk `anon`/`authenticated` (hanya konfigurasi non-rahasia); `INSERT`/`UPDATE`/`DELETE` hanya untuk `public.is_admin()`.
   - `promo_codes`, `customers`, `orders`, `order_sequences`, `order_status_logs`, `payments`, `invoices`, `testimonials`:
     - **`anon` tidak mendapat hak `SELECT`/`INSERT`/`UPDATE`/`DELETE` langsung pada tabel-tabel mentah ini** agar tidak ada enumerasi kode promo, PII pelanggan (`nama`, WA, email), data keuangan, maupun relasi `order_id`/`customer_id` pada testimoni via PostgREST endpoint.
     - `public.is_admin()` mendapat akses `SELECT` (dan `INSERT`/`UPDATE`/`DELETE` sesuai aturan trigger immutability & BR-18).
     - Halaman publik & checkout berinteraksi melalui Next.js Server Components / Route Handlers yang memakai `service_role` / RPC tervalidasi (dengan `tracking_token` untuk `/order/[kode]`).
3. **Storage Buckets (`storage.buckets` + `storage.objects` RLS):**
   - `template-covers`: `public = true`, limit `2 MB`, mime `image/jpeg, image/png, image/webp, image/avif`. Read publik, write/delete hanya `public.is_admin()`.
   - `site-assets`: `public = true`, limit `2 MB`, mime `image/jpeg, image/png, image/webp`. Read publik, write/delete hanya `public.is_admin()`.
   - `payment-proofs`: **`public = false` (PRIVAT wajib)**, limit `5 MB`, mime `image/jpeg, image/png, image/webp, application/pdf`.
     - Read/list di `storage.objects` hanya untuk `public.is_admin()` (atau via Next.js signed URL bagi admin).
     - `anon` dilarang membaca/menghapus isi bucket `payment-proofs`; unggahan dari pelanggan dilakukan lewat endpoint server Next.js setelah memverifikasi `kode_order` + `tracking_token`.

---

### 2.4 Stored Procedures (RPC) & Views Publik (`supabase/migrations/0003_functions_and_views.sql`)

1. **Views Publik Bebas PII:**
   - `public.approved_testimonials_public`: menampilkan `id`, `template_id`, `template_nama`, `rating`, `ulasan`, `nama_tampilan`, `urutan_tampil`, `dibuat_pada` untuk `testimonials` dengan `status_moderasi = 'disetujui'`, terurut `urutan_tampil ASC, dimoderasi_pada DESC`. `GRANT SELECT ON public.approved_testimonials_public TO anon, authenticated;`.
   - `public.template_ratings_public`: mengelompokkan `testimonials` (`status_moderasi = 'disetujui'`) per `template_id`, menghitung `jumlah_ulasan` dan `rata_rata_rating = ROUND(AVG(rating)::numeric * 2) / 2.0` (`BR-20`, `F-28`). `GRANT SELECT ON public.template_ratings_public TO anon, authenticated;`.
2. **RPC Atomik (hanya diekspos terkendali ke server/`service_role` atau `is_admin()` via `REVOKE ALL FROM PUBLIC`):**
   - `public.create_order_atomic(...)`:
     - Input: `p_nama`, `p_nomor_whatsapp`, `p_nomor_whatsapp_normalized`, `p_email`, `p_template_id`, `p_nama_mempelai_wanita`, `p_nama_mempelai_pria`, `p_tanggal_acara`, `p_kode_promo` (`text DEFAULT NULL`), `p_catatan_pelanggan` (`text DEFAULT ''`), `p_sumber_order` (`text DEFAULT 'web'`).
     - Logika transaksi:
       1. Validasi template aktif.
       2. Ambil `harga_awal` dari `site_settings.harga_normal` (fallback `219000` jika key hilang).
       3. Validasi promo jika `p_kode_promo` diisi (atau jika ada `campaign_aktif_id` otomatis tanpa kode promo, sesuai `BR-02`/`BR-12`): `SELECT ... FOR UPDATE` pada `promo_codes`, cek `status_aktif = true`, masa berlaku `now() BETWEEN berlaku_dari AND berlaku_sampai`, dan `kuota IS NULL OR kuota_terpakai < kuota`. Hitung `potongan_promo`:
          - `nominal`: `LEAST(nilai_potongan, harga_awal)`
          - `persen`: `LEAST(ROUND((harga_awal::numeric * nilai_potongan) / 100)::integer, harga_awal)`
          - Increment `kuota_terpakai = kuota_terpakai + 1`.
       4. Cari/buat row `customers` berdasar `nomor_whatsapp_normalized` (update `nama`/`email` terbaru jika pelanggan lama pesan lagi).
       5. Generate `kode_order` via `INSERT INTO order_sequences (tahun, last_seq) VALUES (v_year, 1) ON CONFLICT (tahun) DO UPDATE SET last_seq = order_sequences.last_seq + 1 RETURNING last_seq` (tahun memakai `Asia/Jakarta`). Format: `'NKH-' || v_year || '-' || lpad(v_seq::text, 4, '0')`.
       6. Insert `orders` (`total_harga = harga_awal`, `total_bayar = harga_awal - potongan_promo`, `batas_bayar = now() + interval '24 hours'`, `link_aktif_sampai = (p_tanggal_acara + interval '1 year')::date`).
       7. Insert `invoices` (`nomor_invoice = 'INV/' || v_kode_order`, snapshot `harga`, `potongan_promo`, `total_bayar`).
       8. Insert `order_status_logs` initial entry.
       9. Return record order + `tracking_token` + `nomor_invoice`.
   - `public.cancel_expired_orders()`:
     - Mencari semua order dengan `status_order = 'baru' AND status_pembayaran IN ('menunggu_pembayaran', 'bukti_ditolak') AND batas_bayar < now()` menggunakan `FOR UPDATE SKIP LOCKED`.
     - Mengubah `status_order = 'batal'`, `alasan_batal = 'lewat_batas_bayar'`, `dibatalkan_pada = now()`, mengembalikan kuota promo (`kuota_terpakai = GREATEST(0, kuota_terpakai - 1)` jika `promo_code_id IS NOT NULL`), dan mencatat log di `order_status_logs`. Mengembalikan jumlah order yang dibatalkan.
     - *(Catatan arsitektur Vercel gratis: dipanggil secara on-demand/lazy dari service layer sebelum membaca status order/tracking/dashboard maupun dari cron harian agar batas 1x24 jam selalu akurat meski tanpa worker background berbayar.)*
   - `public.reactivate_cancelled_order(p_order_id uuid, p_catatan_admin text DEFAULT '')`:
     - Hanya `service_role` atau `public.is_admin()`.
     - Cek `status_order = 'batal'`. Jika punya `promo_code_id`, pastikan promo masih aktif, belum kadaluarsa, dan kuota masih cukup sebelum meng-increment `kuota_terpakai` (atau lepas `promo_code_id`? Tolak dengan pesan jelas jika promo habis/nonaktif agar tidak kebablasan kuota!). Set ulang `status_order = 'baru'`, `batas_bayar = now() + interval '24 hours'`, `dibatalkan_pada = NULL`, `alasan_batal = NULL`, log ke `order_status_logs`.
   - `public.verify_order_payment(p_payment_id uuid, p_status_verifikasi text, p_catatan_admin text DEFAULT '')`:
     - Validasi `p_status_verifikasi IN ('terverifikasi', 'ditolak')`.
     - Memperbarui `payments`, `orders.status_pembayaran` (`lunas_terverifikasi` / `bukti_ditolak`), `invoices.status_bayar` + `invoices.payment_id`, serta mencatat `order_status_logs` secara atomik.

---

### 2.5 Seed Data Resmi (`supabase/seed.sql`)

Idempotent (`ON CONFLICT DO NOTHING` / `ON CONFLICT (kunci) DO UPDATE` yang aman):
1. `templates`: 1 baris:
   - `nama = 'Azure Modern'`
   - `slug = '01-azure-modern'`
   - `kategori = 'Undangan Digital Web'`
   - `deskripsi = 'Undangan pernikahan digital modern editorial dengan nama tamu personal dan RSVP real-time.'`
   - `gambar_preview = '/assets/images/og-social-card.png'` *(aset lokal sementara bebas 404 sebelum cover khusus Azure Modern ditambahkan di Slice 3)*
   - `link_demo = 'https://nikahiya-template-1.pages.dev'`
   - `fitur = '["Nama tamu personal", "RSVP real-time", "Galeri foto", "Musik latar", "Peta lokasi", "Countdown", "Love story"]'::jsonb`
   - `badge = NULL` *(wajib NULL agar badge tidak muncul sebelum diisi admin — PRD 5.2)*
   - `status_aktif = true`, `urutan_tampil = 1`
2. `site_settings`:
   - `harga_normal`: `219000`
   - `campaign_aktif_id`: `null`
   - `nomor_whatsapp_order`: `"6287723143269"`
   - `qris_image_url`: `"/assets/images/qris-nikahiya.jpg"`
   - `petunjuk_pembayaran`: `"Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya."`
   - `kontak_footer`: objek JSON memuat 5 kontak persis `copy.md` (`0877-2314-3269`, `nikahiya.id@gmail.com`, `@nikahiya.id`, `Nikahiya ID` dengan URL Facebook `https://www.facebook.com/profile.php?id=61597788742213`, `@nikahiya.id`)
   - `teks_faq`: array 5 tanya-jawab persis `copy.md`
   - `teks_landing`: objek JSON copy Hero/Penjelasan/Kenapa Nikahiya/Cara Order/CTA Akhir persis `copy.md`
3. **Nol seed terlarang:** Dilarang menyisipkan data sample ke `customers`, `orders`, `payments`, `invoices`, `testimonials`, atau promo aktif di `promo_codes`.

---

### 2.6 Core Domain Logic TypeScript (`src/types/` & `src/lib/domain/`)

1. **`src/types/domain.ts`:**
   - Konstanta & label resmi (harus persis huruf besar/kecil di `copy.md` & PRD Section 5.1/5.3):
     - `ORDER_STATUSES`: `'baru' | 'dikerjakan' | 'revisi' | 'selesai' | 'batal'` → `ORDER_STATUS_LABELS`: `'Baru'`, `'Dikerjakan'`, `'Revisi'`, `'Selesai'`, `'Batal'`
     - `PAYMENT_STATUSES`: `'menunggu_pembayaran' | 'bukti_diunggah' | 'lunas_terverifikasi' | 'bukti_ditolak'` → `PAYMENT_STATUS_LABELS`: `'Menunggu Pembayaran'`, `'Bukti Diunggah'`, `'Lunas / Terverifikasi'`, `'Bukti Ditolak'`
     - `TESTIMONIAL_STATUSES`: `'menunggu_persetujuan' | 'disetujui' | 'ditolak' | 'disembunyikan'` → `TESTIMONIAL_STATUS_LABELS`: `'Menunggu Persetujuan'`, `'Disetujui'`, `'Ditolak'`, `'Disembunyikan'`
   - Validasi transisi status sesuai PRD:
     - Order hanya bisa mulai `dikerjakan` jika `status_pembayaran === 'lunas_terverifikasi'` (`BR-03`, `BR-11`)!
     - Order `batal` dapat diaktifkan kembali admin menjadi `baru` (`BR-10`).

2. **`src/lib/domain/pricing.ts`:**
   - `DEFAULT_GLOBAL_PRICE_IDR = 219000`
   - `formatRupiah(amount: number): string` → memformat angka bulat non-negatif menjadi `"Rp219.000"` (`Intl.NumberFormat("id-ID")` atau digit dot separator tanpa spasi setelah `Rp` dan tanpa `,00`).
   - `validatePromo(promo, inputCode, now)`:
     - Cek `status_aktif === true`
     - Cek `berlaku_dari <= now <= berlaku_sampai`
     - Cek `kuota === null || kuota_terpakai < kuota`
     - Cek kesesuaian `kode` (jika `promo.kode !== null`, input wajib cocok `trim().toUpperCase()`, dan jika input code diisi saat promo `null`/tidak cocok → gagal dengan pesan exact `copy.md`: `"Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya."`).
     - Sukses → `"Kode promo dipakai. Total bayar sudah dipotong."`.
   - `calculateOrderPricing({ basePrice, promo, inputCode, now })`:
     - Hitung `potonganPromo`:
       - `nominal`: `Math.min(Math.max(0, promo.nilai_potongan), basePrice)`
       - `persen`: `Math.min(Math.max(0, Math.round((basePrice * promo.nilai_potongan) / 100)), basePrice)`
     - Hasil akhir: `hargaAwal = basePrice`, `totalHarga = basePrice`, `totalBayar = basePrice - potonganPromo`.
   - `calculateProductRatingSummary(ratings: readonly number[])`:
     - Jika kosong → `null` (`BR-20`: rating tidak ditampilkan sebelum ada testimoni disetujui).
     - Jika ada → `{ average: Math.round((sum / count) * 2) / 2, count }` (`0.5` terdekat).

3. **`src/lib/domain/order.ts`:**
   - `PAYMENT_WINDOW_HOURS = 24`
   - `MAX_REVISIONS_PER_ORDER = 2`
   - `INVITATION_ACTIVE_YEARS = 1`
   - `getJakartaYear(date?: Date): number` (memakai `Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", year: "numeric" })`).
   - `formatOrderCode(year: number, sequence: number): string` → `` `NKH-${year}-${String(sequence).padStart(4, "0")}` ``.
   - `formatInvoiceNumber(kodeOrder: string): string` → `` `INV/${kodeOrder}` ``.
   - `calculatePaymentDeadline(createdAt: Date): Date` (`createdAt + 24 * 60 * 60 * 1000`).
   - `isOrderPaymentExpired(order, now = new Date()): boolean`: `order.status_order === "baru" && (order.status_pembayaran === "menunggu_pembayaran" || order.status_pembayaran === "bukti_ditolak") && new Date(order.batas_bayar).getTime() < now.getTime()`.
   - `calculateInvitationActiveUntil(eventDate: Date): Date` (`UTC date + 1 year`).
   - `normalizeWhatsAppNumber(input: string): string`: bersihkan karakter non-digit; jika diawali `0`, ubah prefix menjadi `62`; jika diawali `8`, tambahkan `62`; tolak jika `< 10` atau `> 15` digit.
   - `checkoutInputSchema` (Zod): validasi seluruh kolom Section 5.4 (`namaPemesan`, `nomorWhatsApp`, `email`, `namaMempelaiWanita`, `namaMempelaiPria`, `tanggalAcara`, `templateSlug`/`templateId`, opsional `kodePromo`, opsional `catatan`).
   - `testimonialInputSchema` (Zod): `rating` (`1..5` int), `ulasan` (`trim`, min `1`, max `300`), `namaTampilan` (`trim`, min `1`, max `80`).
   - `canCustomerSubmitOrEditTestimonial(orderStatus, existingStatus)`: hanya `orderStatus === "selesai"` dan (`existingStatus === null` atau `existingStatus === "menunggu_persetujuan"`).

4. **`src/lib/domain/invoice.ts`:**
   - `buildInvoiceSnapshot(...)`: membentuk objek sesuai `copy.md` (`nomorInvoice`, `tanggal`, `namaPelanggan`, `tema`, `harga`, `potonganPromo`, `totalBayar`, `statusBayar`, `statusBayarLabel`).
   - `buildTrackingPath(kodeOrder: string, trackingToken: string): string` → `` `/order/${encodeURIComponent(kodeOrder)}?token=${encodeURIComponent(trackingToken)}` ``.

---

### 2.7 Supabase Clients, Storage & Single-Admin Auth (`/admin/login`)

1. **`src/lib/supabase/env.ts`:**
   - `getSupabasePublicEnv()` memvalidasi `NEXT_PUBLIC_SUPABASE_URL` (URL valid) dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (non-empty).
   - `getSupabaseServiceRoleKey()` membaca `process.env.SUPABASE_SERVICE_ROLE_KEY`, dan melempar error deskriptif bila dipanggil saat kosong atau dari konteks browser (`typeof window !== "undefined"`).
2. **`src/lib/supabase/client.ts`**, **`server.ts`**, **`admin.ts`**:
   - `admin.ts` wajib meng-import `"server-only"` pada baris pertama agar Next.js gagal kompilasi jika ada Client Component yang keliru meng-importnya!
3. **`src/lib/supabase/storage.ts`:**
   - Konstanta bucket: `STORAGE_BUCKETS = { templateCovers: "template-covers", siteAssets: "site-assets", paymentProofs: "payment-proofs" }`.
   - Helper `validatePaymentProofFile({ size, type, name })` (`max 5MB`, mime `image/jpeg | image/png | image/webp | application/pdf`) dan `buildPaymentProofObjectPath(kodeOrder, fileName)` (sanitasi filename, bebas path traversal `..`).
4. **Auth Admin & Middleware (`src/lib/auth/admin.ts`, `src/middleware.ts`, `src/app/admin/login/`):**
   - `getAuthenticatedAdmin()`:
     1. Memanggil `supabase.auth.getUser()` pada server SSR client (`cookies()`).
     2. Jika tidak ada user → `null`.
     3. Memeriksa via `createAdminClient()` ke tabel `admin_users` apakah `user.id` terdaftar (`eq("user_id", user.id)`). Jika tidak terdaftar → `null`.
   - `requireAdminUser()`: memanggil `getAuthenticatedAdmin()`, jika `null` langsung `redirect("/admin/login")`.
   - `src/middleware.ts` (`matcher: ["/admin/:path*"]`):
     - Refresh sesi `@supabase/ssr`.
     - Panggil `supabase.auth.getUser()`.
     - Jika user mengunjungi `/admin/login` dan sudah login (valid) → redirect ke `/admin` *(opsional aman setelah verifikasi)*; jika mengakses `/admin` atau `/admin/*` selain `/admin/login` tanpa user login → redirect ke `/admin/login`.
   - `src/app/admin/login/page.tsx`:
     - Mobile-first `360px`, memakai design token (`#F6EDD9` canvas, `#FAF5EA` card, `#A3381E` tombol `Masuk Dashboard`, input tinggi `>= 44px` & `text-[16px]` di mobile agar bebas auto-zoom sesuai `design.md` Section 9).
     - Email + Password form memanggil Server Action `signInAdmin`, menampilkan pesan error generik aman jika gagal (`"Email atau kata sandi salah."` — jangan membocorkan akun terdaftar/tidak).
     - **Dilarang** menampilkan link "Daftar", "Buat Akun", atau registrasi publik.
   - `src/app/admin/page.tsx`:
     - Server Component yang memanggil `requireAdminUser()`, menampilkan status sementara (`Dashboard Admin — Terautentikasi sebagai <email>`, catatan `"11 menu dashboard dikerjakan pada Slice 5"`) dan tombol `Keluar` (`signOutAdmin`).
5. **`supabase/README.md` & pembaruan `README.md`:**
   - Dokumentasikan langkah setup Supabase gratis, menjalankan migrasi `0001..0003` + `seed.sql`, membuat 1 user admin di Supabase Auth Dashboard, mengisi baris `public.admin_users`, serta mengupdate status `README.md` ke Slice 2.

---

## 3. Acceptance Criteria (Definisi Selesai)

Slice 2 dinyatakan **LOLOS** apabila seluruh poin berikut terpenuhi:

- [ ] **AC-01 (Build, Typecheck, Lint & Test):** `npm run typecheck`, `npm run lint`, `npm test`, dan `npm run build` semuanya lulus (exit code `0`) tanpa error.
- [ ] **AC-02 (Kelengkapan Skema Supabase):** `0001_initial_schema.sql` mendefinisikan seluruh tabel PRD 8.1 (`templates`, `customers`, `orders`, `promo_codes`, `payments`, `invoices`, `testimonials`, `site_settings`) plus `admin_users`, `order_sequences`, `order_status_logs` dengan constraint status & relasi yang akurat, serta **tidak** menyimpan kolom harga/rating bebas di `templates` dan mengunci `payments.metode = 'QRIS'`.
- [ ] **AC-03 (Keamanan RLS & Private Storage):** Seluruh 11 tabel mengaktifkan RLS (`ENABLE ROW LEVEL SECURITY`); tabel PII & keuangan (`customers`, `orders`, `payments`, `invoices`, raw `testimonials`, `promo_codes`, `admin_users`, `order_sequences`, `order_status_logs`) tertutup bagi akses `anon` langsung; bucket `payment-proofs` dikonfigurasi `public = false` dan hanya bisa dibaca `is_admin()`.
- [ ] **AC-04 (RPC Atomik & Immutability):** Tersedia RPC `create_order_atomic` (kode `NKH-YYYY-NNNN` WIB, `INV/NKH-YYYY-NNNN`, `batas_bayar` +24 jam, lock & kuota promo), `cancel_expired_orders` (batal otomatis lewat 1x24 jam & kembalikan kuota promo), `reactivate_cancelled_order`, dan `verify_order_payment`; trigger memblokir perubahan nominal/nomor pada `invoices`, mencegah testimoni untuk order non-`selesai`, dan melarang admin mengubah `rating`/`ulasan` testimoni (`BR-18`).
- [ ] **AC-05 (Seed Data Bersih & Anti-Dummy):** `supabase/seed.sql` hanya mengisi **1 template (`Azure Modern` / `01-azure-modern`, `badge = NULL`)** dan `site_settings` default (`harga_normal = 219000`, `campaign_aktif_id = null`, QRIS `/assets/images/qris-nikahiya.jpg`). Nihil seed customer/order/payment/invoice/testimoni/promo aktif.
- [ ] **AC-06 (Core Pricing, Promo, Order & Invoice Logic):** Helper TypeScript di `src/lib/domain/` menghitung `Rp219.000`, potongan promo nominal/persen dengan validasi status/periode/kuota/kode dan pesan persis `copy.md`, pembulatan rating `0.5` (`null` jika 0 ulasan), format `NKH-YYYY-NNNN` & `INV/...`, normalisasi nomor WA, serta validasi input checkout & testimoni (maks `300` char).
- [ ] **AC-07 (Supabase Clients & Guard Server-Only):** `src/lib/supabase/admin.ts` dilindungi `"server-only"` dan tidak pernah terbawa ke client bundle; `.env.example` dan kode bebas hardcoded secret/service key.
- [ ] **AC-08 (Auth Admin Single-Account Guard):** Mengakses `/admin` tanpa login diarahkan ke `/admin/login` (diterapkan di middleware & server guard `requireAdminUser()` yang memverifikasi `getUser()` + `admin_users`). `/admin/login` mobile-friendly di `360px` tanpa horizontal overflow dan tanpa form registrasi publik.
- [ ] **AC-09 (Unit Test Coverage & Kualitas):** Unit test untuk domain pricing, order, invoice, storage/env validation, auth guard, dan login UI lolos dengan coverage memadai (`>= 80%` di `src/lib/domain/`), berjalan offline tanpa membutuhkan kredensial live Supabase.
- [ ] **AC-10 (Scope & Guardrails):** Tidak ada fitur UI Slice 3 (Landing Page/Katalog), Slice 4 (Checkout UI/PDF), atau Slice 5 (11 menu Dashboard); repo `heycahya/wedding-invitation`, domain/DNS, QRIS file asli, dan Clicky tidak disentuh; tidak ada `git commit`/`git push` otomatis.

---

## 4. Panduan Pengujian untuk Model C (Tester)

1. Jalankan static checks, unit tests (plus cek coverage pada `src/lib/domain/`), dan production build:
   - `npm run typecheck`
   - `npm run lint`
   - `npm test` (serta `npx vitest run --coverage` jika `@vitest/coverage-v8` tersedia atau cek semua cabang logika)
   - `npm run build` (pastikan route `/admin/login` & `/admin` dan middleware terkompilasi tanpa error `server-only` leak)
2. Audit statis SQL di `supabase/migrations/*.sql` & `supabase/seed.sql`:
   - Cek semua tabel memiliki `ENABLE ROW LEVEL SECURITY`, tidak ada `USING (true)` yang membocorkan PII ke `anon`, bucket `payment-proofs` set `public = false`, `payments.metode` terkunci `'QRIS'`.
   - Cek parity antara logika SQL (`create_order_atomic`, `cancel_expired_orders`, `verify_order_payment`, `ROUND(AVG(rating)*2)/2`) dan pure TypeScript helper.
   - Cek `supabase/seed.sql`: hanya 1 template (`Azure Modern`), `harga_normal = 219000`, `campaign_aktif_id = null`, **nihil** testimoni/order/promo contoh.
3. Audit keamanan & guardrails kode TypeScript:
   - Pastikan `SUPABASE_SERVICE_ROLE_KEY` hanya dibaca di server (`admin.ts` memakai `"server-only"`), tidak ada file `"use client"` yang meng-import `admin.ts`.
   - Grep kata terlarang di `src/` & `supabase/`: tidak boleh ada `clicky`, transfer bank/rekening checkout, DP/cicilan, atau hardcoded API key.
4. Uji browser (`360×800` & `1280×800`):
   - Akses `GET /admin` tanpa cookie login → pastikan redirect ke `/admin/login`.
   - Cek `/admin/login` di `360×800`: bebas horizontal scroll (`scrollWidth <= innerWidth`), input/tombol touch target `>= 44px`, font input `>= 16px`, tidak ada tombol/link registrasi, tampil memakai palet `#F6EDD9` / `#A3381E` / `#2B140E`, tanpa console error/404.
5. Susun test report PASS/FAIL per AC (`AC-01` s.d. `AC-10`) di `.agents/reports/002-slice-2-test-report.md` beserta pesan update untuk Mamat.
