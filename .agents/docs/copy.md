# Copy Nikahiya.id

Semua teks resmi website Nikahiya.id terkumpul di dokumen ini.
[prd.md](prd.md) memegang kerangka fitur dan aturan bisnis, [design.md](design.md) memegang token visual, [ui-guideline.md](ui-guideline.md) memegang struktur UI riil, dan dokumen ini memegang seluruh teks publik, checkout, invoice, serta label dashboard.

**Versi:** 2.0 — 20 Desember 2026 *(Nada suara: minimalis elegan, ringkas, alami, non-AI)*

## Aturan yang mengikat semua copy

Angka dan aturan inti di bawah ini berlaku seragam di seluruh permukaan (Hero, card produk, checkout, FAQ, invoice, dashboard):

| Hal | Teks resminya |
| :--- | :--- |
| Tagline | Disambut Sebelum Datang. |
| Harga | Rp219.000, satu harga global untuk semua theme, bisa diatur admin dari dashboard (menu Konten & Harga) |
| Promo / campaign | Tidak ada promo yang aktif saat ini. Campaign baru diinput admin dari dashboard kalau ada, dan cuma tampil di site selama campaign itu aktif |
| Cara bayar | Lunas 100% di awal, via QRIS |
| Batas waktu bayar | 1x24 jam sejak order dibuat. Lewat dari itu order otomatis batal |
| Refund | Pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai tidak bisa direfund. Jika Nikahiya yang membatalkan order, pembayaran dikembalikan penuh |
| Revisi | Maksimal 2x |
| Waktu pengerjaan | 2x24 jam setelah data lengkap diterima dan pembayaran terverifikasi |
| Link undangan aktif | 1 tahun sejak tanggal acara |
| Batas order | Tidak ada batas maksimal order yang ditulis di copy publik |

Larangan mutlak di semua copy:
- Jangan menampilkan harga selain nilai dari dashboard, atau teks promo ketika tidak ada campaign aktif.
- Jangan mengarang angka pencapaian ("100+ pasangan", dsb.), kuota palsu, testimoni contoh, atau kode promo contoh.
- Jangan menjanjikan DP, cicilan, atau pembayaran via transfer bank/rekening untuk launch ini.

---

## Navbar

| Posisi | Teks |
| :--- | :--- |
| Kiri | Logo Nikahiya.id |
| Tengah | Beranda, Produk, Cara Order, FAQ |
| Kanan | Kontak |

Klik logo kembali ke Beranda (`/`). Klik **Kontak** scroll halus ke `#footer`. Di layar mobile (`360px`), menu masuk ke tombol **Menu** dengan drawer navigasi lengkap.

---

## Hero

Tidak ada teks promo dan tidak ada angka pencapaian karangan di Hero.

| Elemen | Teks |
| :--- | :--- |
| Badge | Dibuat khusus per pasangan |
| Header | Undangan digital yang menyapa setiap tamu. |
| Sub header | Satu link rapi dengan nama tamu di sampul dan RSVP langsung. Jadi 2x24 jam setelah data lengkap, termasuk 2x revisi. |
| CTA utama | Lihat Tema |
| CTA kedua | Konsultasi WA |

| Tombol | Tujuan |
| :--- | :--- |
| Lihat Tema | Scroll ke section `#produk` |
| Konsultasi WA | Buka WhatsApp untuk tanya-tanya sebelum order |

### Mockup preview HP di Hero
Menggunakan aset gambar mockup HP asli (`public/assets/images/hero-mockup-azure-modern.webp`) dari screenshot live demo pertama **Azure Modern** (`01-azure-modern`), menampilkan sampul undangan dengan nama tamu di cover.

### Trust strip di bawah CTA Hero

> Jadi 2x24 jam · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar QRIS

*(Section `Penjelasan singkat` / `IntroSection` ditiadakan di v2.0 agar halaman langsung ringkas dan fokus.)*

---

## Kenapa Nikahiya

- Header section: Kenapa Nikahiya

Empat poin dalam kartu terpisah (per-card) dengan ikon Material 3, ditulis singkat tanpa pujian berlebih:

**1. Dirangkai khusus untuk kalian**

Setiap undangan disusun per order sesuai cerita dan detail acaramu, bukan template massal yang tinggal ganti nama.

**2. Tamu disapa dengan namanya**

Nama tamu muncul langsung di halaman sampul sejak link dibuka. Kesan pertama terasa lebih hangat dan personal.

**3. Semua informasi di satu link**

RSVP real-time, galeri foto, musik, peta lokasi, hitung mundur, hingga love story tersimpan rapi dalam satu tautan.

**4. Harga dan aturan jelas sejak awal**

Satu harga Rp219.000, bayar lunas via QRIS. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x.

---

## Produk

Launch pakai 1 produk dulu: theme pertama **Azure Modern**. Produk berikutnya ditambah dari dashboard admin tanpa perlu mengubah copy section ini.

Grid menampilkan 9 produk pertama; tombol **Show More** hanya muncul bila jumlah produk aktif sudah lebih dari 9.

### Teks section Produk

- Header: Pilih tema undanganmu
- Sub header: Coba demo langsungnya. Cocok, lanjut checkout. Mau tanya dulu, silakan chat WA.
- Tombol muat tambahan (hanya jika > 9): Show More

### Card produk

Urutan elemen dari atas:

| Elemen | Isi |
| :--- | :--- |
| Cover | Gambar preview theme (`cover-azure-modern.webp` untuk Azure Modern) |
| Badge | Hanya tampil jika badge diisi di dashboard |
| Disc | Hanya tampil jika ada campaign / promo aktif di dashboard |
| Rating | Rata-rata rating testimoni Disetujui dibulatkan ke 0,5 + jumlah ulasan. Tidak tampil sebelum ada testimoni disetujui |
| Nama theme | Azure Modern |
| Harga | Rp219.000 (mengikuti harga aktif di dashboard Konten & Harga) |
| CTA | Preview + Beli |

- **Preview** membuka link demo live di tab baru.
- **Beli** langsung menuju Checkout Langkah 1 (`/checkout?theme=<slug>`). Tidak ada halaman detail produk.

---

## Cara Order

- Header section: Cara Order
- Sub header: Empat langkah singkat. Checkout langsung di web, konsultasi kapan saja lewat WA.

| Langkah | Judul | Teks |
| :--- | :--- | :--- |
| 1 | Pilih tema | Buka katalog dan klik Preview untuk mencoba demo aslinya. |
| 2 | Checkout & bayar QRIS | Isi data singkat lalu bayar lunas via QRIS dalam 1x24 jam. Tanpa DP. |
| 3 | Kirim data & revisi | Setelah pembayaran terverifikasi, kirim data acaramu. Tersedia hingga 2x revisi. |
| 4 | Link siap dibagikan | Selesai 2x24 jam setelah data lengkap. Link final aktif 1 tahun sejak tanggal acara. |

Catatan di bawah langkah: Masih ingin tanya-tanya dulu? Chat lewat WhatsApp sebelum checkout, nanti tetap kami arahkan ke order web biar rapi.

---

## Harga dan promo / campaign

Tidak ada section Harga terpisah; seluruh informasi harga tampil di blok Katalog dan ringkasan Checkout, mengikuti nilai dari menu **Konten & Harga** di dashboard.

Teks harga & ketentuan resmi:

> Rp219.000. Bayar lunas via QRIS sebelum pengerjaan dimulai. Revisi maksimal 2x, selesai 2x24 jam setelah data lengkap. Link undangan aktif 1 tahun sejak tanggal acara.

**Promo / campaign:** Tidak ada campaign aktif secara default. Label diskon, harga coret, dan banner campaign hanya muncul selama ada campaign aktif dari dashboard.

---

## Testimoni

Posisi sebelum FAQ. Header section: **Kata Mereka**.

- Hanya menampilkan testimoni berstatus **Disetujui** di dashboard, sesuai urutan yang diatur admin.
- Disembunyikan sepenuhnya jika belum ada testimoni yang disetujui.
- Isi card: avatar inisial, nama tampilan, rating bintang (1–5), teks ulasan (maks. 300 karakter), dan nama theme yang dipesan.

### Form testimoni di halaman tracking (khusus order `Selesai`)

| Elemen | Teks |
| :--- | :--- |
| Header form | Kasih rating buat undanganmu |
| Penjelasan | Ceritain pengalamanmu pesan di Nikahiya. Testimonimu tampil di website setelah admin cek dulu. |
| Label rating | Rating |
| Label ulasan | Ulasan (maks. 300 karakter) |
| Label nama | Nama yang ditampilkan |
| Tombol kirim | Kirim Testimoni |
| Pesan setelah kirim | Makasih, testimonimu sudah masuk. Admin cek dulu, baru tampil di website setelah disetujui. |
| Catatan ubah | Kamu masih bisa ubah rating, ulasan, dan nama tampilan selama testimonimu belum dicek admin. Setelah dicek, hubungi admin via WhatsApp kalau mau mengubahnya. |

---

## FAQ

Header section: **FAQ** (subjudul opsional singkat: `Pertanyaan yang paling sering ditanyakan sebelum pesan.`). Lima pertanyaan tampil dalam accordion animasi mulus:

**Berapa lama undangannya jadi?**

2x24 jam setelah data lengkap kami terima dan pembayaranmu lunas terverifikasi.

**Bayarnya gimana?**

Lunas 100% di awal lewat QRIS saat checkout di web. Tidak ada DP, cicilan, atau transfer bank. Selesaikan bayar dalam 1x24 jam agar order tidak batal otomatis, lalu unggah bukti bayar di halaman pembayaran untuk verifikasi admin.

**Bisa revisi berapa kali?**

Maksimal 2x per order.

**Data apa saja yang perlu disiapkan?**

Saat checkout cukup isi nama pemesan, WhatsApp, email, nama kedua mempelai, dan tanggal acara (plus kode promo atau catatan bila ada). Data lengkap untuk pengerjaan seperti foto, lokasi, dan detail acara kami kumpulkan setelah pembayaran terverifikasi.

**Harganya berapa dan sudah termasuk apa saja?**

Rp219.000, satu harga untuk semua tema. Sudah termasuk nama tamu personal di sampul, RSVP real-time, revisi maksimal 2x, dan masa aktif link 1 tahun sejak tanggal acara. Pengerjaan selesai 2x24 jam setelah data lengkap. Jika ada campaign promo aktif, potongannya otomatis terlihat di kartu tema dan halaman checkout.

---

## CTA akhir

- Header: Siap menyambut tamumu?
- Sub header: Pilih tema, bayar lunas via QRIS, undangan siap dalam 2x24 jam.
- CTA utama: Beli Sekarang (scroll ke `#produk`)
- CTA kedua: Konsultasi WA

---

## Footer

| Bagian | Isi |
| :--- | :--- |
| Logo dan tagline | Logo Nikahiya.id (cream), lalu: Disambut Sebelum Datang. |
| Link navigasi | Beranda, Produk, Cara Order, FAQ |
| Kontak (dengan ikon per kanal) | Daftar 5 kanal resmi di bawah |
| Catatan pembayaran | Pembayaran via QRIS |
| Copyright | © 2026 Nikahiya.id. All rights reserved. |
| Kredit personal & pembuat | Crafted with love & coffee · by @heycahya (link ke https://instagram.com/heycahya) |

Kontak resmi (masing-masing tampil dengan ikon & tautan aktif):

- WhatsApp: `0877-2314-3269`
- Gmail: `nikahiya.id@gmail.com`
- Instagram: `@nikahiya.id`
- Facebook: `Nikahiya ID`
- Threads: `@nikahiya.id`

---

## Checkout, pembayaran, dan invoice

Teks transaksi ringkas dan jelas, dikunci 3 langkah: `1 Data` · `2 Bayar` · `3 Selesai`.

### Langkah 1: Data

| Elemen | Teks |
| :--- | :--- |
| Header halaman | Checkout |
| Label kolom nama pemesan | Nama Pemesan |
| Label kolom WhatsApp | Nomor WhatsApp |
| Label kolom email | Email |
| Label kolom mempelai wanita | Nama Mempelai Wanita |
| Label kolom mempelai pria | Nama Mempelai Pria |
| Label kolom tanggal acara | Tanggal Acara |
| Label kolom catatan | Catatan (opsional) |
| Tema | Tema yang dipilih dari card produk, tampil di ringkasan, tidak diisi manual |
| Label kode promo | Kode Promo (hanya berlaku kalau ada campaign / kode promo yang aktif di dashboard) |
| Tombol cek promo | Pakai Kode |
| Pesan promo berhasil | Kode promo dipakai. Total bayar sudah dipotong. |
| Pesan promo gagal | Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya. |
| Ringkasan | Harga, Potongan Promo, Total Bayar |
| Tombol buat order | Buat Order |
| Catatan di bawah tombol | Bayar lunas via QRIS dalam 1x24 jam setelah order dibuat. Lewat dari itu order otomatis batal. Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap diterima. |

### Langkah 2: Bayar

| Elemen | Teks |
| :--- | :--- |
| Header halaman | Pembayaran |
| Instruksi | Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya. |
| Label nominal | Total Bayar |
| Label batas waktu | Selesaikan pembayaran dalam 1x24 jam sejak order dibuat. Lewat dari itu order otomatis batal. |
| Catatan refund | Pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai tidak bisa direfund. Jika Nikahiya yang membatalkan order, pembayaran dikembalikan penuh. |
| Label upload | Upload Bukti Bayar |
| Tombol upload | Kirim Bukti Bayar |
| Pesan setelah upload | Bukti bayar kamu sudah masuk. Admin cek dulu, statusnya berubah jadi Lunas / Terverifikasi setelah cocok. |
| Pesan order batal otomatis | Waktu bayar sudah habis, order ini otomatis dibatalkan. Hubungi admin via WhatsApp kalau kamu masih mau order. |

### Langkah 3: Selesai & Halaman Tracking

| Elemen | Teks |
| :--- | :--- |
| Header halaman Selesai | Order Diterima |
| Penjelasan | Simpan kode order dan link tracking di bawah ini. Kamu bisa cek status order, status pembayaran, dan invoice dari link itu, tanpa perlu login. |
| Header halaman tracking | Status Order |
| Label kode order | Kode Order |
| Label invoice | Invoice |
| Label tracking | Link Tracking |
| Label status order | Status Order |
| Label status pembayaran | Status Pembayaran |
| Tombol unduh invoice | Unduh Invoice |
| Tombol konsultasi | Konsultasi WA |
| Pesan bukti ditolak | Bukti bayar ditolak. Upload ulang bukti bayarnya, atau hubungi admin via WhatsApp. |
| Catatan status | Pengerjaan mulai setelah pembayaran terverifikasi dan data lengkap diterima. Selesai 2x24 jam setelah data lengkap, revisi maksimal 2x. |

Format kode order: `NKH-[tahun]-[4 digit]`. Format invoice: `INV/` + kode order.

---

## Dashboard

11 menu admin tetap konsisten: `Ringkasan`, `Order`, `Pembayaran`, `Produk`, `Promo / Campaign`, `Pelanggan`, `Invoice`, `Keuangan`, `Testimoni`, `Konten & Harga`, `Pengaturan`.

Status order: `Baru`, `Dikerjakan`, `Revisi`, `Selesai`, `Batal`.
Status pembayaran: `Menunggu Pembayaran`, `Bukti Diunggah`, `Lunas / Terverifikasi`, `Bukti Ditolak`.
Status testimoni: `Menunggu Persetujuan`, `Disetujui`, `Ditolak`, `Disembunyikan`.

---

## Pesan WhatsApp untuk konsultasi

- Dari kartu tema: `Halo kak, aku mau konsultasi dulu soal tema [nama tema] di Nikahiya.id.`
- Umum (Hero / Cara Order / CTA Akhir / Footer): `Halo kak, aku mau konsultasi dulu soal undangan digital di Nikahiya.id.`
