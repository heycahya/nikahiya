# Test Report — GitHub Issue #2 (Fase 1 / Slice 2: Supabase Schema, RLS, Storage, Auth Admin & Core Pricing/Order/Invoice Logic)

- **Repository:** `heycahya/nikahiya` (`/storage/emulated/0/Development/nikahiya`)
- **Issue:** `#2` ([002-slice-2-supabase.md](file:///storage/emulated/0/Development/nikahiya/.agents/issues/002-slice-2-supabase.md))
- **Role Penguji:** Model C — Tester (verifikasi tanpa mengubah kode)
- **Tanggal Uji:** 2026-12-18
- **Status Keseluruhan:** **PASS (10/10 Acceptance Criteria Lolos, 0 Bug Blocker, 4 Catatan Non-Blocking / Edge Case)**

---

## 1. Lingkungan & Cakupan Pengujian

Karena workspace `/storage/emulated/0/Development/nikahiya` berada pada filesystem Android FUSE (`noexec`), static checks (`tsc`, `eslint`, `vitest`), `next build` (dengan `NEXT_TEST_WASM_DIR`), dan `next start` dijalankan pada runner internal (`/data/user/0/com.agy/files/projects/nikahiya`). Audit SQL dilakukan secara statis terhadap `supabase/migrations/*.sql` dan `supabase/seed.sql` *(migrasi belum dijalankan ke database Supabase live)*.

---

## 2. Hasil Acceptance Criteria (`AC-01` s.d. `AC-10`)

| Kriteria | Ringkasan Hasil Uji | Status |
| :--- | :--- | :--- |
| **AC-01 (Build, Typecheck, Lint & Test)** | `tsc --noEmit` (`exit 0`), `eslint .` (`exit 0`), `vitest run` (`exit 0`, **10 file / 27 test** lolos semua), dan `next build` (`exit 0` pada retry; lihat catatan transient `next/font/google`). | **PASS** |
| **AC-02 (Kelengkapan Skema Supabase)** | `0001_initial_schema.sql` membuat tepat **11 tabel** (`admin_users`, `templates`, `customers`, `promo_codes`, `order_sequences`, `orders`, `order_status_logs`, `payments`, `invoices`, `testimonials`, `site_settings`). Tidak ada kolom `harga`/`rating` bebas di `templates`; `payments.metode` dikunci `CHECK (metode = 'QRIS')`; `orders` & `invoices` memiliki constraint `total_bayar = total_harga - potongan_promo` (`harga - potongan_promo`). | **PASS** |
| **AC-03 (Keamanan RLS & Private Storage)** | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` aktif pada **11/11 tabel**. Tabel PII/keuangan (`admin_users`, `customers`, `promo_codes`, `order_sequences`, `orders`, `order_status_logs`, `payments`, `invoices`, raw `testimonials`) tidak memiliki policy untuk `anon`. Bucket `payment-proofs` diatur `public = false` (`5 MB`, `image/jpeg, image/png, image/webp, application/pdf`), read/delete hanya `public.is_admin()`. | **PASS** |
| **AC-04 (RPC Atomik & Immutability)** | 5 RPC tersedia di `0003_functions_and_views.sql` (`create_order_atomic`, `cancel_expired_orders`, `reactivate_cancelled_order`, `verify_order_payment`, `submit_or_update_customer_testimonial`) dengan `REVOKE ALL ... FROM PUBLIC`. View publik bebas PII (`approved_testimonials_public`, `template_ratings_public` memakai `ROUND(AVG(rating)::numeric * 2) / 2.0`). Trigger `invoices_immutable` dan `testimonials_enforce_rules` aktif. | **PASS** |
| **AC-05 (Seed Data Bersih & Anti-Dummy)** | `supabase/seed.sql` hanya menyisipkan **1 template** (`Azure Modern` / `01-azure-modern`, `badge = NULL`, demo `https://nikahiya-template-1.pages.dev`) dan `site_settings` default (`harga_normal = 219000`, `campaign_aktif_id = null`, `qris_image_url = "/assets/images/qris-nikahiya.jpg"`). **0 insert** ke `customers`, `orders`, `payments`, `invoices`, `testimonials`, atau `promo_codes`. | **PASS** |
| **AC-06 (Core Pricing, Promo, Order & Invoice Logic)** | `src/lib/domain/{pricing,order,invoice}.ts` + unit tests lolos: `Rp219.000`, promo nominal/persen dengan pesan exact `copy.md`, rating dibulatkan ke `0.5` (`null` jika kosong), tahun `Asia/Jakarta`, format `NKH-YYYY-NNNN` & `INV/...`, batas bayar `24` jam, aktif undangan `1` tahun (termasuk kabisat), normalisasi WA, schema Zod checkout & testimoni maks `300` karakter. | **PASS** |
| **AC-07 (Supabase Clients & Guard Server-Only)** | `src/lib/supabase/admin.ts` & `src/lib/auth/admin.ts` memakai `"server-only"`. Tidak ada file `"use client"` yang meng-import modul server/admin/services. Grep `.next/static/` mengembalikan `NO_CLIENT_BUNDLE_LEAK`. `.env.local` ter-ignore Git (`.gitignore:23:.env.*`), `.env.example` tidak ter-ignore, dan nol hardcoded secret. | **PASS** |
| **AC-08 (Auth Admin Single-Account Guard)** | Uji live `next start`: `GET /admin` → HTTP `307` ke `/admin/login`; `GET /admin/orders` → HTTP `307` ke `/admin/login`; `GET /admin/login` → HTTP `200`, `robots: noindex`, tanpa teks `daftar`/`buat akun`/`sign up`/`register`. Di `360×800`, bebas overflow (`scrollWidth: 360`), input `47.59px` (`16px` font), tombol `Masuk Dashboard` `44px` (`rgb(163, 56, 30)`). | **PASS** |
| **AC-09 (Unit Test Coverage & Kualitas)** | **10 file test / 27 test cases** seluruhnya lulus offline tanpa koneksi live Supabase (`site` 2, `pricing` 5, `order` 6, `invoice` 2, `env` 3, `storage` 2, `admin` 3, `LoginPage` 1, `Footer` 1, `Navbar` 2). *(Catatan: package `@vitest/coverage-v8` belum terpasang sehingga angka persentase coverage otomatis tidak dihitung.)* | **PASS** |
| **AC-10 (Scope & Guardrails)** | Route di `src/app/` hanya `/`, `/admin`, `/admin/login` (nihil UI Slice 3–5). `invitation-templates` tidak tersentuh (`Nov 27 11:17`). `public/assets/images/qris-nikahiya.jpg` tetap `147401` byte dengan SHA-256 `ff2d91a1a1c9a22d3db312e92cab2378753e344c86261c1d7741006d4c4c1d48`. Tidak ada `clicky`, `rekening`, payment gateway, atau commit/push otomatis. | **PASS** |

---

## 3. Bukti Eksekusi Command & Pemeriksaan Live

### A. Static Checks, Test & Production Build
- `node ./node_modules/typescript/bin/tsc --noEmit` → `TYPECHECK_EXIT=0`
- `node ./node_modules/eslint/bin/eslint.js .` → `LINT_EXIT=0`
- `node ./node_modules/vitest/vitest.mjs run` → `TEST_EXIT=0` (`10 passed`, `27 passed`)
- `node ./node_modules/next/dist/bin/next build`:
  - Percobaan pertama setelah `rm -rf .next` sempat gagal di `next/font/google` (`TypeError: Cannot read properties of null (reading '1')` saat mengambil Google Fonts).
  - Percobaan ulang langsung lulus (`BUILD_RETRY_EXIT=0`): `/` (`124 B`), `/_not-found` (`998 B`), `/admin` (`124 B`), `/admin/login` (`1.02 kB`), `Middleware` (`96.5 kB`).

### B. Audit Kata Terlarang, Secret & Aset
- Grep `clicky|rekening|transfer bank|\bdp\b|uang muka|cicilan|midtrans|xendit|wrangler|cloudflare` pada `src/`, `supabase/`, `README.md`, `.env.example`:
  - `src/components/layout/__tests__/Footer.test.tsx:72-73` — hanya assertion negatif `expect(...).not.toContain(...)`.
  - `supabase/seed.sql:64` — hanya kalimat **negasi** FAQ #2 sesuai `copy.md` (`"Tidak ada DP, tidak ada cicilan, tidak pakai transfer bank untuk launch ini."`).
  - Nihil penyebutan `clicky`, `rekening`, `midtrans`, `xendit`, `wrangler`, atau `cloudflare`.
- Grep hardcoded secret / token: `NO_SECRETS`.
- Grep `SUPABASE_SERVICE_ROLE_KEY` pada `.next/static/`: `NO_CLIENT_BUNDLE_LEAK`.
- `.env.local` ter-ignore (`.gitignore:23:.env.*`); `.env.example` tidak ter-ignore.
- `public/assets/images/qris-nikahiya.jpg`: `147401` byte, SHA-256 identik dengan file upload awal.

### C. HTTP Auth Guard & Headless Chrome CDP (`360×800` & `1280×800`)
- `GET /admin` → `307` `Location: http://localhost:3196/admin/login`
- `GET /admin/orders` → `307` `Location: http://localhost:3196/admin/login`
- `GET /admin/login` → `200`, memuat `noindex`, tanpa kata daftar/registrasi
- **Mobile `360×800`:** `scrollWidth: 360` (`innerWidth: 360`), `bodyBg: rgb(246, 237, 217)` (`#F6EDD9`), `cardBg: rgb(250, 245, 234)` (`#FAF5EA`), input email & password `278×47.59px` (`fontSize: 16px`), tombol `Masuk Dashboard` `278×44px` (`rgb(163, 56, 30)` / `#A3381E`).
- **Desktop `1280×800`:** `scrollWidth: 1265` (`innerWidth: 1280`).
- `badResponses`: `[]`, `consoleErrors`: `[]`, `exceptions`: `[]`.

---

## 4. Temuan & Catatan Non-Blocking (Untuk Mamat / Model D / Slice 5)

- **Bug Blocker:** **Tidak ada (0 blocker).**
- **Catatan Non-Blocking / Edge Cases SQL & Pengujian:**
  1. **`verify_order_payment` (`0003_functions_and_views.sql:369-446`) belum mengecek status order/payment sebelumnya:** Jika RPC dipanggil ulang pada order berstatus `batal` atau pembayaran yang sudah `terverifikasi`, status pembayaran/invoice bisa berubah menjadi `lunas_terverifikasi` sementara `orders.status_order` tetap `'batal'`. Disarankan tambah guard `IF v_order.status_order = 'batal' THEN RAISE EXCEPTION ...` (atau aktifkan kembali dulu) di perbaikan berikut/sebelum Slice 5.
  2. **`reactivate_cancelled_order` (`0003_functions_and_views.sql:330-335`) tidak mengecek `now() < v_promo.berlaku_dari`:** Hanya mengecek `now() > v_promo.berlaku_sampai`. Dampak rendah karena order awal hanya bisa memakai promo yang sudah aktif, namun baik disamakan kondisinya.
  3. **Policy `site_settings_public_read` (`0002_storage_and_rls.sql:42-47`) memakai `USING (true)`:** Aman untuk 8 key saat ini karena semuanya data publik non-rahasia, namun **jangan pernah menyimpan credential/secret** di tabel `site_settings` pada Slice 5.
  4. **Belum dieksekusi ke Supabase Live & catatan build/coverage:** Migrasi `0001..0003`, `seed.sql`, dan pengisian `public.admin_users` perlu dijalankan manual di **Supabase Dashboard → SQL Editor** (sesuai `supabase/README.md`) untuk menguji roundtrip login admin live & RLS nyata. Build bersih sempat mengalami error sementara `next/font/google` (lolos pada retry). `@vitest/coverage-v8` belum terpasang sehingga metrik persentase coverage tidak dihitung otomatis.
