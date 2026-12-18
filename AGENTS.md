---
description: Aturan utama project Nikahiya.id (heycahya/nikahiya) — disinkronkan dengan .agents/docs/prd.md dan .agents/docs/copy.md v1.0 Final.
---

# Nikahiya.id Project Rules

1. **Sumber Acuan Tunggal:** Patuhi [.agents/docs/prd.md](.agents/docs/prd.md) dan [.agents/docs/copy.md](.agents/docs/copy.md) (v1.0 Final). Jangan mengarang fitur, copy, angka pencapaian, atau testimoni di luar dokumen tersebut.
2. **Tech Stack Resmi (PRD Section 8):** **Next.js + TypeScript**, hosting **Vercel** (paket gratis, deploy dari branch `main`), dan **Supabase** (Postgres, Auth admin tunggal, Storage). Jangan menambah framework lain atau layanan berbayar tanpa persetujuan.
3. **Aturan Pembayaran & Harga:** Harga global Rp219.000 (diatur dari dashboard, tanpa campaign aktif default). Pembayaran hanya **QRIS manual lunas 100% di awal** memakai aset resmi [assets/images/qris-nikahiya.jpg](assets/images/qris-nikahiya.jpg) (batas bayar 1x24 jam, verifikasi manual admin). Dilarang menambah payment gateway, transfer bank/rekening, atau sistem DP/cicilan.
4. **Katalog, Checkout & Testimoni:** Tidak ada halaman detail produk (`Preview` membuka demo live di tab baru, `Beli` langsung masuk checkout 3 langkah: `1 Data`, `2 Bayar`, `3 Selesai`). Testimoni hanya dari order `Selesai` lewat link tracking dan baru tampil setelah status `Disetujui` admin (tanpa dummy/seed testimoni).
5. **Desain Mobile-First:** Semua halaman publik wajib mobile-first dan diuji pada lebar `360px`.
6. **Batas Repository & Domain:** Jangan mengubah Template 1 pada repo `heycahya/wedding-invitation` (`invitation-templates/01-azure-modern`), jangan menyambungkan/mengubah domain `nikahiya.my.id` atau DNS tanpa instruksi eksplisit, dan jangan mempertahankan atau menautkan Clicky.
7. **Kepatuhan Bertahap & Git:** Kerjakan hanya langkah yang diperintahkan (jangan memulai Fase 1 atau melakukan `git commit`/`git push` sebelum diminta).
