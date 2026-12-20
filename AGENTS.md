---
description: Aturan utama & workflow multi-model project Nikahiya.id (heycahya/nikahiya) — mengacu pada .agents/docs/prd.md, copy.md, design.md, dan ui-guideline.md.
---

# Nikahiya.id Project Rules

1. **Sumber Acuan Tunggal:** Patuhi [.agents/docs/prd.md](.agents/docs/prd.md), [.agents/docs/copy.md](.agents/docs/copy.md), [.agents/docs/design.md](.agents/docs/design.md), dan [.agents/docs/ui-guideline.md](.agents/docs/ui-guideline.md). Jangan mengarang fitur, angka pencapaian, atau testimoni di luar dokumen tersebut.
2. **Tech Stack Resmi (PRD Section 8):** **Next.js + TypeScript**, hosting **Vercel** (paket gratis, deploy dari branch `main`), dan **Supabase** (Postgres, Auth admin tunggal, Storage). Jangan menambah framework lain atau layanan berbayar tanpa persetujuan.
3. **Aturan Pembayaran & Harga:** Harga global Rp219.000 (diatur dari dashboard, tanpa campaign aktif default). Pembayaran hanya **QRIS manual lunas 100% di awal** memakai aset resmi [public/assets/images/qris-nikahiya.jpg](public/assets/images/qris-nikahiya.jpg) (batas bayar 1x24 jam, verifikasi manual admin). Dilarang menambah payment gateway, transfer bank/rekening, atau sistem DP/cicilan.
4. **Katalog, Checkout & Testimoni:** Tidak ada halaman detail produk (`Preview` membuka demo live di tab baru, `Beli` langsung masuk checkout 3 langkah: `1 Data`, `2 Bayar`, `3 Selesai`). Testimoni hanya dari order `Selesai` lewat link tracking dan baru tampil setelah status `Disetujui` admin (tanpa dummy/seed testimoni).
5. **Desain Mobile-First:** Semua halaman publik dan `/admin` wajib mobile-first dan diuji pada lebar `360px`.
6. **Batas Repository & Domain:** Jangan mengubah Template 1 pada repo `heycahya/wedding-invitation` (`invitation-templates/01-azure-modern`), jangan menyambungkan/mengubah domain `nikahiya.my.id` atau DNS tanpa instruksi eksplisit, dan jangan mempertahankan atau menautkan Clicky.
7. **Kepatuhan Bertahap & Git:** Kerjakan hanya langkah yang diperintahkan. **Dilarang melakukan `git commit` atau `git push` tanpa perintah eksplisit dari Cahya.**

## Workflow Multi-Model

1. **Model A — Planner:** Hanya menyusun rencana/issue dalam format `.md` di `.agents/issues/` lalu menerbitkannya ke GitHub Issue `heycahya/nikahiya`. **Dilarang coding** saat menjalankan peran Planner.
2. **Model B — Builder:** Mengerjakan implementasi issue tersebut berdasarkan prompt manual dari Cahya.
3. **Model C — Tester:** Menguji hasil pengerjaan Model B, menyusun test report dan pesan update untuk Mamat.
4. **Model D — Fixer:** Memperbaiki bug bila ditemukan saat verifikasi Mamat dan Cahya.
5. **Siklus Issue Berikutnya:** Setelah verifikasi lolos, Mamat menginstruksikan Model A untuk membuat issue berikutnya. Jangan memulai pekerjaan atau issue baru sebelum diminta.

## Workflow PR

1. **Model A — Planner:** Membuat file issue `.md` di `.agents/issues/` dan menerbitkannya ke GitHub Issue `heycahya/nikahiya`. **Dilarang coding** saat menjalankan peran Planner.
2. **Model B — Implementer:** Bekerja di **branch baru** (misalnya `slice-5-dashboard-admin`), **jangan bekerja langsung di `main`**. Setelah selesai, commit di branch tersebut, push branch itu, dan buka **PR ke `main`**. **Dilarang merge PR sendiri.**
3. **Model C — Tester:** Menguji **PR tersebut** (bukan `main`), menulis test report ke `.agents/reports/`, lalu menyusun pesan update untuk Mamat.
4. **Review & Merge:** Mamat mereview diff PR di GitHub. **Cahya** yang melakukan merge PR ke `main` setelah Mamat menyatakan oke.
5. **Model D — Debugger:** Memperbaiki **hanya** bug yang dilaporkan Model C di **branch PR yang sama**, lalu push kembali ke branch tersebut agar **Model C** dapat menguji ulang.
6. **Aturan Push `main`:** **Dilarang melakukan `git commit` atau `git push` langsung ke `main`** tanpa perintah eksplisit dari Cahya; push hanya dilakukan ke branch PR.
