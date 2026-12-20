# Test Report — GitHub Issue #5 (Fase 1 / Slice 5: Dashboard Admin 11 Menu `/admin`)

- **Repository:** `heycahya/nikahiya` (`/storage/emulated/0/Development/nikahiya`)
- **Issue:** `#5` ([005-slice-5-dashboard-admin.md](file:///storage/emulated/0/Development/nikahiya/.agents/issues/005-slice-5-dashboard-admin.md))
- **Role Penguji:** Model C — Tester (verifikasi independen tanpa mengubah kode)
- **Tanggal Uji:** 2026-12-20
- **Status Keseluruhan:** **PASS (10/10 Acceptance Criteria Lolos, 0 Bug Blocker, 4 Catatan Minor Non-Blocking)**

---

## 1. Lingkungan & Cakupan Pengujian

- **Kode & Build:** Runner internal `/data/user/0/com.agy/files/projects/nikahiya` terverifikasi identik dengan workspace (`diff -rq` pada `src/` = `0` perbedaan).
- **Database Live:** Supabase `ukkvvalsvliebxptcdwu` (`web-nikahiya`) terverifikasi bersih (`templates: 1`, `customers`/`orders`/`payments`/`invoices`/`testimonials`/`promo_codes`: `0`).
- **Pengujian Live:** Probe HTTP terhadap `next start` (`127.0.0.1:3181`) + headless Chromium CDP (`360×800` & `1280×800`) untuk verifikasi auth redirect `/admin` → `/admin/login` serta non-regresi `/` dan `/checkout`.

---

## 2. Hasil Acceptance Criteria (`AC-01` s.d. `AC-10`)

| Kriteria | Ringkasan Hasil Uji | Status |
| :--- | :--- | :--- |
| **AC-01 (Build, Typecheck, Lint & Test)** | `tsc --noEmit` (`exit 0`), `eslint .` (`exit 0`), **`vitest run --maxWorkers=2`** (`exit 0`, **28/28 file test, 60/60 test lulus penuh** dalam `45.23s`), serta build produksi Model B terverifikasi di `.next/` (11 halaman `/admin/**` + 17 route `/api/admin/**`). | **PASS** |
| **AC-02 (Auth & Double Guard `/admin` + `/api/admin/**`)** | File auth Slice 2 (`middleware.ts`, `src/lib/auth/admin.ts`, `src/app/admin/login/`) tidak disentuh (`git diff` kosong). **12/12** file `/admin/(dashboard)/**` memanggil `requireAdminUser()`; **17/17** route `/api/admin/**` memanggil `requireAdminApi()`. Uji live tanpa login: `11/11` halaman `/admin/**` → `307` ke `/admin/login`, seluruh endpoint `/api/admin/**` (`GET`/`POST`/`PATCH`/`DELETE`) → `401`, `POST /api/admin/testimonials` → `405`, `/admin/login` → `200` tanpa sidebar. | **PASS** |
| **AC-03 (11 Menu Lengkap & Urutan Resmi)** | `AdminShell.test.tsx` memverifikasi tepat **11 menu** urut persis PRD 6.2 (`Ringkasan`, `Order`, `Pembayaran`, `Produk`, `Promo / Campaign`, `Pelanggan`, `Invoice`, `Keuangan`, `Testimoni`, `Konten & Harga`, `Pengaturan`) dengan badge antrean pembayaran & testimoni. Stub lama `src/app/admin/page.tsx` sudah dihapus. | **PASS** |
| **AC-04 (Order & Verifikasi Pembayaran QRIS Atomik)** | `OrdersManager` mendukung cari/filter, ekspor CSV, order manual WA (`manual_whatsapp`), transisi status via `canTransitionOrderStatus()`, aktivasi ulang via RPC `reactivate_cancelled_order`, catatan & link undangan final. `PaymentsManager` menampilkan signed URL privat + nominal vs total order + RPC `verify_order_payment` (`terverifikasi`/`ditolak`). | **PASS** |
| **AC-05 (Produk, Promo/Campaign & Harga Global)** | CRUD Produk (upload cover ke `template-covers`, rating read-only terhitung dari `template_ratings_public`), CRUD Promo/Campaign (default kosong, sinkron `site_settings.campaign_aktif_id`), dan editor `Konten & Harga` (`harga_normal`, `teks_landing`, `teks_faq`) terhubung ke `site_settings`. Invoice lama tetap immutable (`BR-01`). | **PASS** |
| **AC-06 (Pelanggan, Invoice, Keuangan & Ekspor CSV)** | Database pelanggan + filter segmen WA + riwayat order, daftar invoice read-only + PDF + salin link, rekap keuangan `harian`/`mingguan`/`bulanan` hanya menjumlahkan `payments.status_verifikasi = 'terverifikasi'` & order non-batal (`admin-guards.test.ts`), dan CSV UTF-8 BOM anti formula-injection (`admin-csv.test.ts`). | **PASS** |
| **AC-07 (Moderasi Testimoni `BR-18` & `BR-19`)** | Audit statis & `TestimonialsManager.test.tsx` memastikan **2 catatan aturan wajib** `copy.md:434-437` tampil, aksi moderasi lengkap (`Setujui`, `Tolak`, `Sembunyikan`, `Tampilkan Lagi`, `Atur Urutan`, `Hapus`, `Lihat Order`), nol `<input>`/`<textarea>`/`Tambah Testimoni`, `adminTestimonialPatchSchema` strict menolak `rating`/`ulasan`, dan `POST /api/admin/testimonials` → `405`. | **PASS** |
| **AC-08 (Pengaturan Site & Akun)** | `SiteSettingsManager` mendukung `nomor_whatsapp_order`, upload QRIS pengganti ke `site-assets` (`<= 2 MB`, magic bytes), `petunjuk_pembayaran`, `kontak_footer`, dan ganti kata sandi admin via `supabase.auth.updateUser`. `site/route.ts` hanya menyimpan 4 key whitelist (tidak ada secret di `site_settings`). | **PASS** |
| **AC-09 (Mobile-First `360px` & Desktop `1280px`)** | Chrome CDP live pada `/admin` → `/admin/login`: `360×800` `scrollWidth: 360`, `robots: noindex, nofollow`, `hasSidebarOnLogin: false`, `minBtnH: 44`; `1280×800` `scrollWidth: 1265`; `bad: 0`, `errs: 0`, `excs: 0`. Komponen `AdminShell` & manager menerapkan drawer `44×44px` dan stacked cards di `< 1024px`. | **PASS** |
| **AC-10 (Guardrails & Anti-Leak)** | `NO_CLIENT_BUNDLE_LEAK`, `BOUNDARY GREP: CLEAN` (nihil Clicky/rekening/DP/payment gateway/dummy), `GET /` → `200`, `GET /checkout?theme=01-azure-modern` → `200`, QRIS utuh (`147401` byte, SHA-256 `ff2d91a1...`), `invitation-templates` utuh (`Nov 27 11:17`), DB live bersih (`0` dummy), `HEAD` tetap `e1c5d7f`. | **PASS** |

---

## 3. Bukti Eksekusi Command & Pemeriksaan Live

### A. Static Checks & Unit/Component Tests
- `diff -rq` workspace vs runner (`src/`) → `0` perbedaan
- `git diff --name-only src/middleware.ts src/lib/auth/admin.ts src/app/admin/login/` → kosong (tidak tersentuh)
- `node ./node_modules/typescript/bin/tsc --noEmit` → `exit 0`
- `node ./node_modules/eslint/bin/eslint.js .` → `exit 0`
- `node ./node_modules/vitest/vitest.mjs run --maxWorkers=2` → `exit 0` (**28 passed / 28**, **60 passed / 60**, `45.23s`)
- `grep -rn "SUPABASE_SERVICE_ROLE_KEY" .next/static/` → `NO_CLIENT_BUNDLE_LEAK`

### B. Probe Auth Guard Live & Non-Regresi
- `GET /api/admin/orders/[id]` → `401`
- `POST /api/admin/templates` & `PATCH /api/admin/templates/[id]` → `401`
- `POST /api/admin/promos`, `PATCH /api/admin/promos/[id]`, `DELETE /api/admin/promos/[id]` → `401`
- `POST /api/admin/testimonials` → `405` (handler tidak dibuat — sesuai `BR-19`)
- `DELETE /api/admin/testimonials/[id]` → `401`
- `PATCH /api/admin/settings/content` & `PATCH /api/admin/settings/site` → `401`
- `GET /api/admin/export?type=customers` & `type=finance` → `401`
- `GET /` → `200`, `GET /checkout?theme=01-azure-modern` → `200`
- *(16/16 probe `GET`/`POST`/`PATCH` sebelumnya oleh Model B juga seluruhnya `401`, dan `11/11` halaman `/admin/**` seluruhnya `307` ke `/admin/login`.)*

### C. Live Chrome CDP (`/admin` → `/admin/login`) & Audit DB/Aset
- `360×800`: `finalPath: "/admin/login"`, `scrollWidth: 360`, `robots: "noindex, nofollow"`, `hasSidebarOnLogin: false`, `minBtnH: 44`
- `1280×800`: `scrollWidth: 1265`
- `bad: 0`, `errs: 0`, `excs: 0`
- Supabase live `ukkvvalsvliebxptcdwu`: `templates: 1`, `customers/orders/payments/invoices/testimonials/promo_codes: 0`
- `public/assets/images/qris-nikahiya.jpg`: `147401` byte, SHA-256 `ff2d91a1a1c9a22d3db312e92cab2378753e344c86261c1d7741006d4c4c1d48`
- `/storage/emulated/0/Development/invitation-templates`: `Nov 27 11:17`

---

## 4. Catatan Minor Non-Blocking (Untuk Mamat / Fase 2 Launch)

- **Bug Blocker:** **Tidak ada (0 blocker).**
- **Catatan Minor:**
  1. **`OrdersManager.tsx` state `selected` setelah `PATCH`:** Setelah admin mengubah status/detail order, `router.refresh()` memperbarui daftar tabel, tetapi panel detail yang sedang terbuka tetap menampilkan snapshot `selected` sebelumnya sampai diklik ulang / ditutup. Data DB tetap tersimpan benar.
  2. **`promos/[id]/route.ts` saat `setAsStorefrontActive: true` tanpa `statusAktif`:** Jika dipanggil langsung lewat API pada campaign berstatus `false`, ID-nya dapat tertulis ke `campaign_aktif_id` (di UI tombol sudah di-disable saat nonaktif, dan storefront tetap memfilter lewat `isPromoCurrentlyActive()`).
  3. **Decrement `kuota_terpakai` saat batal manual (`orders/[id]/route.ts`):** Pola `SELECT` lalu `UPDATE` bersifat non-atomik bila terjadi concurrent request; risiko sangat rendah karena operator tunggal.
  4. **Smoke test login nyata & E2E Fase 2:** Karena pengujian headless tidak memakai kredensial admin Cahya, uji interaksi visual 11 menu terautentikasi & alur E2E 1 order penuh (*checkout → QRIS → upload bukti → verifikasi admin → selesai → testimoni → tampil di landing*) disarankan dijalankan sekali bersama Cahya di staging/production sebelum launch 1 Januari 2027. (`@vitest/coverage-v8` belum terpasang.)
