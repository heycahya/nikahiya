# PRD — Nikahiya.id

**Site Utama, Katalog Template, dan Dashboard Admin**

**Versi:** 1.0 Final
**Tanggal:** 18 Desember 2026

Dokumen ini adalah spesifikasi final untuk pembangunan site utama Nikahiya.id: landing page, katalog template, checkout dan pembayaran QRIS di web, dan dashboard admin. Dokumen ini menjadi sumber acuan tunggal untuk pembangunan. Copy yang tampil di site diatur di file copy terpisah (`copy.md`) dan harus selalu sama dengan aturan di dokumen ini.

---

## 1. Ringkasan proyek

| Parameter | Detail |
| :--- | :--- |
| Nama proyek | Nikahiya.id — Site Utama |
| Produk | Undangan digital pernikahan, made to order |
| Tagline | "Disambut Sebelum Datang." |
| Target pasar | Pasangan Gen Z yang peduli desain dan mau undangan premium, bukan template massal |
| Tujuan site | Landing page, katalog template, checkout dan pembayaran QRIS di web, dan dashboard admin |
| Developer | Nikahiya sendiri, single developer |
| Repo | `heycahya/nikahiya` |
| Folder lokal | `/storage/emulated/0/Development/nikahiya` |
| Domain | `nikahiya.my.id` |
| Launch | 1 Januari 2027 |
| Target Januari 2027 | 10 order |

### Masalah yang dipecahkan

- Etalase dan order selama ini terpisah-pisah, jadi data pelanggan, status bayar, dan keuangan tidak tercatat rapi.
- Sudah ada 1 produk / template yang siap dijual, tapi belum ada satu site utama yang merangkum brand, katalog, harga, dan cara order dalam satu tempat.

Site ini menyelesaikan itu dalam satu domain: calon pengantin paham brand-nya, bisa lihat demo nyata, lalu pilih sendiri jalurnya — langsung checkout dan bayar lunas di web, atau konsultasi dulu di WhatsApp. Semua order yang masuk lewat web tersimpan sebagai data: data pelanggan, status pembelian, invoice, dan catatan keuangan yang bisa dikelola admin.

Clicky tidak dipakai lagi. Site utama ini adalah satu-satunya etalase dan jalur order resmi Nikahiya.id.

---

## 2. Ruang lingkup

### 2.1 In scope untuk rilis awal

| Modul | Deskripsi |
| :--- | :--- |
| Landing page | Penjelasan brand, tagline, keunggulan, harga, cara order, testimoni, FAQ, dan dua ajakan yang jelas: Beli Sekarang (checkout di web) dan Konsultasi Dulu (WhatsApp). Tidak ada promo / campaign yang tampil secara default; campaign baru tampil kalau admin mengaktifkannya di dashboard |
| Katalog template | Daftar produk yang sudah ada dan siap dijual — untuk rilis awal 1 produk. Strukturnya: kategori Undangan Digital Web, klasifikasi theme, tiap produk tampil sebagai satu card (lihat Section 5.2) |
| Kartu produk | Satu card per produk, isinya berurutan: cover, badge (hanya tampil kalau badge-nya diisi di data produk), disc (hanya tampil kalau ada campaign aktif), rating (hanya tampil kalau sudah ada testimoni disetujui untuk theme itu), nama theme, harga, dan dua CTA: Preview dan Beli. Tidak ada halaman detail produk |
| Checkout di web | Checkout 3 langkah: 1 Data, 2 Bayar, 3 Selesai. Ada form input data checkout di Langkah 1 (lihat Section 5.4). Tanpa akun login pelanggan |
| Pembayaran QRIS | Setelah checkout, pelanggan melihat QRIS dan nominal total yang harus dibayar lunas sekali bayar, lalu mengunggah bukti bayar. Batas waktu bayar 1x24 jam sejak order dibuat. Tanpa payment gateway |
| Kode promo / campaign | Sistem campaign disiapkan tapi tidak aktif secara default. Kalau admin mengaktifkan campaign dari dashboard, pelanggan bisa memasukkan kode promo saat checkout dan sistem memvalidasi kode, masa berlaku, kuota, dan besar potongannya sebelum total dihitung |
| Invoice otomatis | Sistem membuat satu invoice otomatis untuk setiap order, dengan nomor invoice, rincian, status bayar, dan file yang bisa diunduh dari halaman tracking dan dibagikan lewat WhatsApp |
| Dashboard admin | Login khusus admin untuk mengelola template, order, pembayaran, promo / campaign, pelanggan, invoice, keuangan, testimoni, harga, dan konten dasar site. Kerangka lengkap 11 menu ada di Section 6.2 |
| Pengelolaan order dan pembelian | Kelola order masuk, verifikasi pembayaran, status pembayaran, status pengerjaan, dan status pengiriman link, semua dari dashboard |
| Database pelanggan | Data pelanggan dari checkout tersimpan rapi dan bisa dicari / diekspor untuk keperluan broadcast promosi berikutnya |
| Manajemen keuangan | Ringkasan pemasukan dari pembayaran lunas yang terverifikasi dan rekap per periode, terhubung langsung dari data order dan pembayaran |
| Testimoni pelanggan | Pelanggan yang ordernya sudah Selesai bisa mengisi satu testimoni lewat link khusus dari halaman tracking / kode ordernya. Testimoni masuk antrean moderasi di dashboard admin dan hanya tampil di landing page setelah disetujui admin (lihat Section 5.3) |
| Halaman dasar | Kebijakan revisi, pertanyaan yang sering diajukan (FAQ, 5 pertanyaan), dan kontak |

### 2.2 Out of scope untuk rilis awal

- Payment gateway (Midtrans, Xendit, dan sejenisnya). Pembayaran hanya lewat QRIS, diverifikasi manual oleh admin.
- Transfer bank / nomor rekening sebagai metode pembayaran di checkout. Untuk launch cukup QRIS saja. QRIS sudah bisa dibayar dari aplikasi bank dan e-wallet pelanggan, jadi rekening tidak ditampilkan di checkout rilis awal.
- Sistem down payment (DP), pembayaran bertahap, atau cicilan. Pembayaran hanya lunas 100% di awal.
- Verifikasi pembayaran otomatis. Bukti bayar yang diunggah pelanggan selalu dicek admin dulu sebelum status berubah jadi terverifikasi.
- Pembuatan undangan otomatis oleh pelanggan sendiri (self-service builder).
- Aplikasi Android atau iOS khusus.
- Multi-vendor, marketplace, dan komisi vendor. Kolaborasi vendor dibahas terpisah dari site ini.
- Template / produk tambahan di luar 1 produk yang sudah ada. Katalog rilis awal memakai 1 produk yang sudah siap; produk baru masuk fase berikutnya.
- Blog dan sistem konten skala besar. Jika ada artikel, cukup halaman statis sederhana dulu.
- Akuntansi lengkap dan laporan keuangan kompleks (jurnal ganda, pajak, laba-rugi formal). Yang dibangun hanya manajemen keuangan sederhana yang terhubung ke order: pemasukan dari pembayaran lunas terverifikasi dan rekap.
- Broadcast massal otomatis dari dalam site. Data pelanggan diekspor dari dashboard dan broadcast dilakukan admin secara manual lewat WhatsApp.
- Formulir testimoni publik yang bisa diisi siapa saja tanpa order. Testimoni hanya bisa diisi lewat link khusus yang terikat ke satu order yang sudah Selesai. Tidak ada unggah foto / video testimoni dan tidak ada balasan publik admin di card testimoni untuk rilis awal.
- Clicky. Clicky tidak dipakai lagi sebagai etalase, jalur order, maupun cadangan.

---

## 3. Alur bisnis

### 3.1 Alur yang dituju

Ada dua jalur masuk, dan keduanya berakhir di data order yang sama di dashboard.

**Jalur A — langsung beli lewat web (jalur utama):**

```text
[Calon pengantin] -> buka nikahiya.my.id
    -> baca landing page -> lihat katalog template
    -> di card produk, klik Preview -> demo template yang dipilih
       terbuka langsung di tab baru (tidak ada halaman detail produk)
    -> kalau cocok, klik Beli di card yang sama -> masuk checkout 3 langkah
    -> Langkah 1 Data: isi form input data checkout di web
       (lihat daftar kolom di Section 5.4)
    -> masukkan kode promo (jika ada) -> total dihitung ulang
    -> order dibuat -> kode order dan nomor invoice dibuat otomatis
    -> Langkah 2 Bayar: halaman pembayaran menampilkan QRIS + nominal total lunas
    -> pelanggan bayar QRIS sekali bayar dalam 1x24 jam -> unggah bukti bayar
    -> admin verifikasi di dashboard -> status: Lunas / Terverifikasi
    -> Langkah 3 Selesai: halaman konfirmasi — kode order, invoice,
       link tracking, dan tombol konsultasi WhatsApp
    -> data lengkap diterima -> pengerjaan 2x24 jam
    -> revisi maksimal 2x
    -> link final dikirim -> link undangan aktif 1 tahun sejak tanggal acara
    -> status: Selesai
    -> setelah Selesai, di halaman tracking pelanggan muncul
       formulir testimoni yang terikat ke kode order itu
    -> pelanggan mengisi rating, ulasan, dan nama tampilan
       (satu kali per order, bisa diubah selama belum dimoderasi)
    -> testimoni masuk dashboard sebagai Menunggu Persetujuan
    -> admin menyetujui / menolak / menyembunyikan di dashboard
    -> hanya yang Disetujui yang tampil di section Testimoni
       landing page dan dihitung ke rating card produk
```

Jika pelanggan tidak menyelesaikan pembayaran dalam 1x24 jam sejak order dibuat, order otomatis berstatus Batal dan kode promo yang dipakai (kalau ada) dikembalikan kuotanya.

**Jalur B — konsultasi dulu lewat WhatsApp:**

```text
[Calon pengantin] -> klik Konsultasi via WhatsApp
    -> chat dan tanya-tanya dengan admin
    -> jika jadi beli, admin arahkan ke checkout web
       (atau admin buatkan order manual dari dashboard)
    -> lanjut mengikuti Jalur A mulai dari pembayaran QRIS lunas
```

Dashboard tidak menggantikan WhatsApp. WhatsApp tetap jadi tempat konsultasi dan ngobrol dengan pelanggan. Yang berubah: transaksi, pembayaran, dan pencatatannya terjadi di web, supaya data pelanggan, status pembelian, invoice, dan keuangan tercatat otomatis dan bisa dikelola admin, bukan tercecer di chat.

---

## 4. Peran dan akses

| Peran | Siapa | Hak akses |
| :--- | :--- | :--- |
| Pengunjung | Siapa saja | Lihat landing page, katalog, dan demo |
| Pelanggan | Calon pengantin yang order | Checkout di web tanpa login, bayar lunas lewat QRIS, unggah bukti bayar, lihat invoice dan status ordernya, konsultasi dan kirim data lewat WhatsApp, minta revisi, dan — hanya jika ordernya sudah Selesai — mengisi satu testimoni lewat link tracking / kode ordernya |
| Admin | Nikahiya sendiri | Login dashboard, kelola template, order, verifikasi pembayaran, promo / campaign, pelanggan, invoice, keuangan, harga, konten dasar, dan moderasi testimoni (setujui, tolak, sembunyikan, atur urutan, hapus) |

Aturan akses:

- Tidak ada registrasi dan login untuk pelanggan di rilis awal. Checkout cukup dengan form input data checkout.
- Pelanggan melihat invoice dan status ordernya lewat link / kode order unik dari hasil checkout, bukan lewat akun. Link itu tidak menampilkan data pelanggan lain.
- Hanya admin yang punya akun. Satu akun admin cukup untuk rilis awal.
- Area dashboard tidak boleh bisa dibuka tanpa login.
- Formulir testimoni hanya bisa dibuka lewat link tracking / kode order unik milik order yang sudah Selesai. Link itu tidak bisa dipakai untuk mengisi testimoni atas order lain, dan tidak membuka data pelanggan lain.
- Data pelanggan di dashboard hanya untuk keperluan pengerjaan order, broadcast promosi Nikahiya.id, dan pengelolaan usaha. Tidak ditampilkan publik dan tidak dibagikan ke pihak lain.

---

## 5. Aturan bisnis

| Kode | Aturan |
| :--- | :--- |
| BR-01 | Harga satu harga global: Rp219.000 per undangan untuk semua theme. Harga bisa diatur admin dari dashboard lewat menu Konten & Harga tanpa ubah kode, dan harga baru hanya berlaku untuk order berikutnya |
| BR-02 | Tidak ada promo / campaign yang aktif secara default. Site launch tanpa promo yang tampil. Sistem campaign disiapkan: admin bisa menginput campaign kapan saja dari dashboard dengan nama campaign, jenis potongan (nominal / persen), nilai potongan, periode berlaku, kuota (opsional), dan kode promo (opsional). Campaign hanya tampil di landing page, card produk (disc), dan checkout kalau statusnya aktif dan masih dalam periode |
| BR-03 | Pembayaran lunas 100% di awal, dibayar penuh sebelum pengerjaan dimulai. Tidak ada sistem down payment (DP), pembayaran bertahap, atau pelunasan terpisah |
| BR-04 | Revisi maksimal 2 kali per order |
| BR-05 | Pengerjaan selesai dalam 2x24 jam setelah data lengkap diterima dan pembayaran lunas terverifikasi |
| BR-06 | Fitur premium adalah standar minimum Nikahiya.id, bukan upsell terpisah |
| BR-07 | Order resmi dibuat lewat checkout di web. Konsultasi tetap lewat WhatsApp. Order dari jalur konsultasi diarahkan ke checkout web, atau dibuatkan manual oleh admin di dashboard |
| BR-08 | Metode pembayaran untuk launch hanya QRIS. Tidak memakai payment gateway dan tidak menampilkan transfer bank / nomor rekening di checkout rilis awal. File QRIS asli diserahkan Nikahiya ke Antigravity (agy) untuk dimasukkan ke folder aset project (`assets/`), dan file yang sama bisa diganti admin dari dashboard menu Pengaturan. Halaman pembayaran menampilkan file QRIS dari aset itu |
| BR-09 | Aturan refund: pembayaran yang sudah terverifikasi dan pengerjaannya sudah dimulai tidak bisa direfund. Jika Nikahiya yang membatalkan order, pembayaran dikembalikan penuh ke pelanggan. Jika pelanggan membatalkan sebelum pembayaran terverifikasi, tidak ada pembayaran yang ditahan |
| BR-10 | Batas waktu bayar adalah 1x24 jam sejak order dibuat. Jika sampai batas itu bukti bayar belum diunggah dan terverifikasi prosesnya belum dimulai, order otomatis berstatus Batal. Admin bisa mengaktifkan kembali order yang batal dari dashboard jika pelanggan menghubungi lewat WhatsApp |
| BR-11 | Pembayaran baru dianggap sah setelah admin memverifikasi bukti bayar di dashboard. Mengunggah bukti bayar saja tidak otomatis mengubah status jadi lunas |
| BR-12 | Kode promo / campaign hanya berlaku jika campaign-nya aktif, masih dalam masa berlaku, dan kuotanya (kalau diatur) belum habis. Potongan dihitung dari total harga. Satu order hanya boleh memakai satu kode promo |
| BR-13 | Setiap order mendapat satu kode order dan satu nomor invoice otomatis (format di Section 5.5). Invoice mencatat nomor, tanggal, nama pelanggan, template, harga, potongan promo, total yang dibayar, dan status bayar. Invoice bisa diunduh pelanggan dari halaman tracking dan dibagikan admin lewat WhatsApp |
| BR-14 | Catatan keuangan diambil dari pembayaran yang sudah terverifikasi saja. Pembayaran yang belum diverifikasi, ditolak, atau order yang batal tidak dihitung sebagai pemasukan |
| BR-15 | Data pelanggan yang tersimpan dari checkout (nama, nomor WhatsApp, template, status pembelian) boleh dipakai admin untuk broadcast promosi Nikahiya.id berikutnya. Broadcast dilakukan manual lewat WhatsApp dari daftar yang diekspor dari dashboard |
| BR-16 | Link undangan aktif 1 tahun sejak tanggal acara. Setelah masa itu link tidak lagi bisa dibuka tamu, dan admin bisa menonaktifkannya dari dashboard |
| BR-17 | Testimoni hanya bisa diisi oleh pelanggan yang ordernya sudah berstatus Selesai, satu testimoni per order, lewat link khusus dari halaman tracking / kode order order tersebut. Pengunjung, calon pelanggan, dan order yang belum Selesai tidak bisa mengisi testimoni |
| BR-18 | Testimoni tidak pernah tampil otomatis. Setiap testimoni masuk sebagai Menunggu Persetujuan dan baru tampil publik setelah admin menyetujuinya di dashboard. Admin bisa menolak, menyembunyikan yang sudah tampil, menampilkan lagi, mengatur urutan tampil, dan menghapus testimoni. Admin tidak mengubah isi rating dan teks ulasan pelanggan; pilihan admin hanya menyetujui apa adanya, menolak, atau menyembunyikannya |
| BR-19 | Testimoni tidak boleh dikarang, dibeli, atau dibuatkan oleh admin atas nama pelanggan. Admin tidak membuat entri testimoni manual di dashboard; semua testimoni harus berasal dari pengisian pelanggan lewat alur BR-17 |
| BR-20 | Rating di card produk adalah rata-rata rating dari testimoni berstatus Disetujui untuk theme tersebut, dibulatkan ke 0,5 terdekat dan ditampilkan bersama jumlah ulasannya. Jika sebuah theme belum punya testimoni yang disetujui, rating tidak ditampilkan untuk theme itu |
| BR-21 | Card testimoni memakai avatar inisial dari nama tampilan. Tidak ada unggah foto profil di testimoni. Panjang ulasan testimoni maksimal 300 karakter |

### 5.1 Status order dan status pembayaran

Status order dan status pembayaran dipisah, supaya admin bisa melihat posisi pengerjaan dan posisi uangnya secara terpisah.

Status order:

```text
Baru -> Dikerjakan -> Revisi -> Selesai
  \-> Batal (termasuk otomatis batal jika lewat batas bayar 1x24 jam)
```

Status pembayaran per order:

```text
Menunggu Pembayaran
  -> Bukti Diunggah -> Lunas / Terverifikasi
  \-> Bukti Ditolak (pelanggan diminta unggah ulang / hubungi admin via WhatsApp)
```

Aturan perpindahan status:

- Order baru dari checkout otomatis berstatus order `Baru` dan status pembayaran `Menunggu Pembayaran`, dengan batas bayar 1x24 jam sejak order dibuat.
- Pengerjaan hanya dimulai setelah status pembayaran mencapai `Lunas / Terverifikasi` (mengikuti BR-03 dan BR-11).
- Link final dikirim setelah pengerjaan dan revisi selesai, karena pembayaran sudah lunas di awal.
- Setiap perubahan status tercatat waktunya, supaya riwayat order bisa ditelusuri dari dashboard.

### 5.2 Produk yang dijual

- Katalog rilis awal berisi 1 produk / template yang sudah ada dan siap dijual.
- **Theme pertama:** nama theme **Azure Modern**, slug `01-azure-modern`, demo live di https://nikahiya-template-1.pages.dev — demo menampilkan pasangan Anin & Raka, Sabtu 20 Februari 2027, dengan 12 section lengkap. Theme ini yang tampil pertama di katalog launch.
- Struktur produk: kategori level 1 adalah **Undangan Digital Web**, klasifikasi level 2 adalah **theme**. Setiap theme adalah satu produk di katalog.
- Isi card produk, urut dari atas:
  1. Cover — gambar preview theme
  2. Badge — hanya tampil kalau badge-nya diisi di data produk di dashboard. Kalau belum ada datanya, badge tidak ditampilkan
  3. Disc — hanya tampil kalau ada campaign aktif (BR-02). Kalau tidak ada campaign aktif, tidak ada harga coret dan tidak ada label diskon di card
  4. Rating — bintang + angka, dihitung dari testimoni yang disetujui untuk theme ini (BR-20). Tidak ditampilkan sebelum ada testimoni asli pertama yang disetujui
  5. Nama theme — untuk produk pertama: Azure Modern
  6. Harga — Rp219.000 (BR-01). Harga ini bisa diatur admin dari dashboard; kalau ada campaign aktif, harga setelah potongan tampil mengikuti aturan campaign itu
  7. CTA — dua tombol: **Preview** dan **Beli**
- **Tidak ada halaman detail produk.** Alurnya langsung dari card:
  - **Preview** → membuka link demo template yang live, di tab baru.
  - **Beli** → langsung masuk checkout 3 langkah (Section 3.1 Jalur A).
- Produk berikutnya baru ditambahkan ke katalog setelah benar-benar siap dan sudah ada demo live-nya. Katalog tidak menampilkan produk yang belum jadi.
- Penempatan card: grid biasa, bukan card besar di tengah dan bukan split preview kiri + info kanan. Grid menampilkan 9 produk pertama. Tombol **Show More** di bawah grid hanya muncul kalau jumlah produk sudah lebih dari 9; selama produknya 9 atau kurang, tombol itu tidak muncul. Untuk launch dengan 1 produk, tombol itu belum tampil.

### 5.3 Testimoni — siapa yang bisa mengisi, moderasi, dan tampilannya

**Siapa yang bisa mengisi dan bagaimana caranya**

- Syaratnya satu: order sudah berstatus `Selesai` (Section 5.1). Tidak ada syarat lain dan tidak ada cara lain.
- Begitu order berubah jadi Selesai, halaman tracking pelanggan untuk order itu (yang dibuka lewat link / kode order uniknya, lihat F-20) menampilkan formulir testimoni. Admin juga boleh membagikan link tracking yang sama lewat WhatsApp saat mengirim link final, supaya pelanggan menemukannya tanpa mencari.
- Formulirnya berisi: rating bintang (wajib), teks ulasan (wajib, maksimal 300 karakter), dan nama tampilan (wajib, diisi awal dari nama pelanggan di order, boleh diganti pelanggan, misalnya menjadi nama pasangan). Card menampilkan avatar inisial dari nama tampilan; tidak ada unggah foto profil (BR-21).
- Satu order hanya bisa menghasilkan satu testimoni. Selama testimoni itu masih Menunggu Persetujuan, pelanggan bisa mengubah rating, ulasan, dan nama tampilannya lewat link yang sama. Setelah disetujui atau ditolak admin, formulir terkunci; perubahan setelah itu hanya bisa lewat admin di WhatsApp.
- Link testimoni terikat ke kode order. Kode order order lain, order yang belum Selesai, dan tebakan kode acak tidak membuka formulir.

**Moderasi di dashboard admin**

Setiap testimoni yang masuk punya satu status moderasi:

```text
Menunggu Persetujuan -> Disetujui -> (bisa) Disembunyikan -> (bisa) Ditampilkan lagi
                     \-> Ditolak
Disetujui / Disembunyikan / Ditolak -> (bisa) Dihapus permanen oleh admin
```

- Di dashboard, admin melihat antrean testimoni dengan penanda jumlah yang Menunggu Persetujuan, lengkap dengan rating, ulasan, nama tampilan, nama pelanggan dan kode order asalnya, theme yang dipesan, dan tanggal order Selesai. Dari situ admin bisa membuka order terkaitnya.
- Aksi admin: Setujui, Tolak, Sembunyikan, Tampilkan lagi, Atur urutan tampil (naik / turun atau angka urutan), dan Hapus. Menolak dan menghapus tidak mengubah order dan tidak mengubah data pelanggan.
- Admin tidak mengedit rating atau teks ulasan (BR-18). Jika ulasannya bagus tapi ada satu kata yang tidak pantas, pilihan admin adalah menolaknya atau meminta pelanggan memperbaikinya lewat WhatsApp, bukan mengubah tulisannya diam-diam.

**Tampilan di landing page**

- Section Testimoni ada di landing page, posisinya sebelum FAQ. FAQ sendiri berisi 5 pertanyaan (lihat Section 6.1).
- Yang tampil hanya testimoni berstatus Disetujui, diurutkan mengikuti urutan yang diatur admin di dashboard.
- Isi tiap card, urut dari atas: avatar inisial, nama tampilan, rating bintang, dan teks ulasan. Card juga menampilkan theme yang dipesan, supaya ulasannya jelas konteksnya.
- Jika belum ada satu pun testimoni yang disetujui, section Testimoni tidak ditampilkan sama sekali di landing page. Tidak ada card contoh, tidak ada placeholder, dan tidak ada angka rating di mana pun di site.
- Begitu ada testimoni yang disetujui untuk sebuah theme, rating card produk theme itu muncul mengikuti BR-20: rata-rata rating testimoni yang disetujui untuk theme tersebut, dibulatkan ke 0,5 terdekat, beserta jumlah ulasannya.

### 5.4 Form input data checkout

Checkout Langkah 1 (Data) adalah form input. Kolomnya sebagai berikut:

| Kolom | Wajib | Keterangan |
| :--- | :--- | :--- |
| Nama pemesan | Ya | Nama orang yang order |
| Nomor WhatsApp | Ya | Nomor aktif untuk konsultasi, pengiriman invoice, dan link final |
| Email | Ya | Untuk pengiriman invoice dan arsip order |
| Nama mempelai wanita | Ya | Nama panggilan / nama yang tampil di undangan |
| Nama mempelai pria | Ya | Nama panggilan / nama yang tampil di undangan |
| Tanggal acara | Ya | Tanggal resepsi / acara utama |
| Theme | Otomatis | Terisi dari card produk yang diklik Beli, tampil di ringkasan dan tidak diisi manual |
| Kode promo | Tidak | Hanya berlaku kalau ada campaign / kode promo yang aktif di dashboard |
| Catatan | Tidak | Permintaan atau keterangan tambahan dari pelanggan |

Di bawah form tampil ringkasan harga: Harga, Potongan Promo (kalau ada), dan Total Bayar. Tombol **Buat Order** membuat order, kode order, dan nomor invoice, lalu membawa pelanggan ke Langkah 2 (Bayar).

Data mempelai lengkap untuk pengerjaan (nama lengkap dan nama orang tua mempelai, urutan acara, alamat lengkap lokasi, foto galeri, dan data lain yang dibutuhkan template) dikumpulkan setelah pembayaran terverifikasi, lewat WhatsApp / form lanjutan yang diarahkan admin. Data itu bukan bagian dari form checkout.

### 5.5 Format kode order dan nomor invoice

- Kode order: `NKH-` + tahun + `-` + nomor urut 4 digit. Contoh format: `NKH-2027-0001`, naik terus tanpa dipakai ulang.
- Nomor invoice: `INV/` + kode order. Contoh format: `INV/NKH-2027-0001`, mengikuti kode order yang sama supaya mudah dicocokkan.
- Kode order dan nomor invoice dibuat otomatis oleh sistem saat order dibuat, unik, dan tidak berubah setelah dibuat, termasuk jika ordernya dibatalkan.
- Invoice bisa dibuka dan diunduh pelanggan (PDF) dari halaman tracking lewat kode ordernya, dan admin membagikan link invoice yang sama lewat WhatsApp setelah pembayaran terverifikasi.

---

## 6. Persyaratan fungsional

| Kode | Fitur | Prioritas | Peran |
| :--- | :--- | :--- | :--- |
| F-01 | Landing page — hero dengan tagline, keunggulan, cara order, harga, testimoni, pertanyaan umum, tombol Beli Sekarang, dan tombol Konsultasi via WhatsApp. Hero mengikuti copy final di copy.md, lengkap dengan mockup HP dan trust strip | Must Have | Pengunjung |
| F-02 | Katalog template — daftar template aktif, satu card per produk, isinya mengikuti Section 5.2 (cover, badge, disc, rating, nama theme, harga, tombol Preview dan Beli). Penempatan card: grid biasa, tampil 9 produk pertama, tombol Show More hanya muncul kalau produk sudah lebih dari 9 | Must Have | Pengunjung |
| F-03 | Kartu produk — cover, badge, disc, rating (dari testimoni yang disetujui, F-28; tidak tampil jika belum ada), nama theme, harga, dan dua tombol: Preview (buka demo di tab baru) dan Beli (masuk checkout). Tidak ada halaman detail produk | Must Have | Pengunjung |
| F-04 | Preview — tombol Preview di card membuka demo template yang live di tab baru, langsung dari card, tanpa halaman perantara | Must Have | Pengunjung |
| F-05 | Konsultasi WhatsApp — membuka WhatsApp dengan pesan awal berisi nama template yang dipilih. Jalur ini untuk tanya-tanya dulu, bukan untuk menutup transaksi | Must Have | Pengunjung |
| F-06 | Login admin — satu akun admin untuk masuk dashboard, memakai Supabase Auth | Must Have | Admin |
| F-07 | Kelola template — tambah, ubah, aktifkan, dan nonaktifkan template di katalog, termasuk gambar dan link demo | Must Have | Admin |
| F-08 | Kelola order dan pembelian — lihat order dari checkout dan order manual, ubah status order dan status pembayaran sesuai Section 5.1, catat catatan admin | Must Have | Admin |
| F-09 | Ringkasan dashboard — jumlah order baru, order dikerjakan, order selesai, order menunggu verifikasi pembayaran, testimoni yang menunggu persetujuan, pemasukan terverifikasi hari ini / bulan ini, dan campaign yang sedang aktif (kalau ada) | Must Have | Admin |
| F-10 | Kelola konten dasar — ubah teks campaign (kalau ada campaign aktif), teks dasar landing page, dan pertanyaan umum tanpa ubah kode | Should Have | Admin |
| F-12 | Pencarian dan filter order — cari berdasarkan nama pelanggan / nomor WhatsApp / nomor invoice dan filter berdasarkan status order dan status pembayaran | Should Have | Admin |
| F-13 | Ekspor data — unduh daftar order, pelanggan, dan rekap keuangan ke file spreadsheet (CSV / XLSX) | Should Have | Admin |
| F-14 | Checkout di web, 3 langkah. Langkah 1 Data: form input data checkout sesuai Section 5.4, lalu ringkasan harga sebelum membuat order. Langkah 2 Bayar: QRIS + unggah bukti (lihat F-16), dengan batas waktu bayar 1x24 jam yang tampil sebagai hitung mundur / keterangan batas waktu. Langkah 3 Selesai: halaman konfirmasi dengan kode order, invoice, link tracking, dan tombol konsultasi WhatsApp (lihat F-20). Tanpa login | Must Have | Pelanggan |
| F-15 | Testimoni di landing page — section Testimoni sebelum FAQ, menampilkan hanya testimoni berstatus Disetujui sebagai card (avatar inisial, nama tampilan, rating, ulasan, theme yang dipesan), diurutkan sesuai urutan admin. Section disembunyikan sepenuhnya jika belum ada testimoni yang disetujui (lihat Section 5.3) | Must Have | Pengunjung |
| F-16 | Halaman pembayaran QRIS (Langkah 2 checkout) — menampilkan QRIS dari folder aset, nominal total lunas, batas waktu bayar 1x24 jam, aturan refund ringkas, petunjuk bayar, serta formulir unggah bukti bayar | Must Have | Pelanggan |
| F-17 | Kode promo di checkout — kolom kode promo, validasi kode, dan perhitungan ulang total bayar secara otomatis | Must Have | Pelanggan / Sistem |
| F-18 | Verifikasi pembayaran — admin melihat bukti bayar, lalu menyetujui atau menolaknya. Persetujuan mengubah status pembayaran jadi Lunas / Terverifikasi dan mencatat waktu verifikasi | Must Have | Admin |
| F-19 | Invoice otomatis — sistem membuat satu invoice per order dengan nomor sesuai Section 5.5, rincian sesuai BR-13, status bayar, dan opsi unduh / bagikan ke pelanggan | Must Have | Sistem / Pelanggan / Admin |
| F-20 | Cek status order — halaman Selesai (Langkah 3 checkout) menampilkan kode order, invoice, dan link tracking; pelanggan bisa melihat status order, status pembayaran, dan invoice-nya lewat link / kode order unik dari hasil checkout. Halaman tracking yang sama menampilkan formulir testimoni (F-26) setelah status order mencapai Selesai | Should Have | Pelanggan |
| F-21 | Database pelanggan — daftar pelanggan dari semua order, bisa dicari dan difilter berdasarkan template dan status pembelian, dan bisa diekspor untuk keperluan broadcast manual lewat WhatsApp | Must Have | Admin |
| F-22 | Manajemen keuangan — ringkasan pemasukan terverifikasi dari pembayaran lunas, jumlah transaksi, dan rekap per periode (harian / mingguan / bulanan), terhubung dari data pembayaran | Must Have | Admin |
| F-23 | Kelola campaign — admin membuat, mengubah, mengaktifkan, dan menonaktifkan campaign dan kode promonya: nama campaign, besar potongan (nominal / persen), masa berlaku, dan kuota pemakaian (opsional). Secara default tidak ada campaign aktif (BR-02) | Must Have | Admin |
| F-24 | Order manual dari dashboard — admin membuat order langsung di dashboard untuk pelanggan dari jalur konsultasi WhatsApp yang tidak checkout sendiri | Should Have | Admin |
| F-25 | Persiapan broadcast — admin memilih / mengekspor daftar nomor WhatsApp pelanggan berdasarkan segmen sederhana (misalnya sudah lunas, belum bayar, atau semua pelanggan) untuk broadcast manual di WhatsApp | Could Have | Admin |
| F-26 | Isi testimoni — jika order berstatus Selesai, halaman tracking order itu menampilkan formulir testimoni (rating bintang wajib, ulasan wajib maksimal 300 karakter, nama tampilan wajib, tanpa unggah foto profil). Satu testimoni per order; bisa diubah pelanggan selama masih Menunggu Persetujuan, terkunci setelah dimoderasi. Pengiriman formulir sekaligus menjadi izin pelanggan untuk menampilkan nama tampilan, rating, dan ulasannya di site | Must Have | Pelanggan |
| F-27 | Moderasi testimoni di dashboard — daftar testimoni dengan filter status moderasi (Menunggu Persetujuan, Disetujui, Ditolak, Disembunyikan), penanda jumlah yang menunggu, detail order asal, dan aksi Setujui, Tolak, Sembunyikan, Tampilkan lagi, atur urutan tampil, dan Hapus. Admin tidak bisa membuat testimoni manual dan tidak bisa mengedit rating / teks ulasan (BR-18, BR-19) | Must Have | Admin |
| F-28 | Rating produk dari testimoni — sistem menghitung rata-rata rating (dibulatkan ke 0,5 terdekat) dan jumlah ulasan dari testimoni berstatus Disetujui per theme, lalu menampilkannya di card produk theme itu (BR-20). Theme tanpa testimoni yang disetujui tidak menampilkan rating | Must Have | Sistem |
| F-29 | Harga & Campaign di dashboard — admin mengatur harga global (default Rp219.000), mengaktifkan / menonaktifkan campaign, dan mengatur potongan, periode, kuota, dan kode campaign dari menu Konten & Harga dan Promo / Campaign (Section 6.2), tanpa ubah kode. Harga yang tampil di card produk, checkout, dan invoice selalu mengambil nilai dari pengaturan ini | Must Have | Admin |
| F-30 | Ringkasan dashboard lengkap — menu Ringkasan menampilkan hitungan order per status, antrean verifikasi pembayaran, antrean moderasi testimoni, pemasukan terverifikasi, campaign aktif, dan aksi cepat ke antrean yang menunggu (Section 6.2 menu 1) | Must Have | Admin |
| F-31 | Pengaturan site — admin mengatur nomor WhatsApp, file QRIS, teks footer / kontak, dan pengaturan dasar site lain dari menu Pengaturan (Section 6.2 menu 11), tanpa ubah kode | Should Have | Admin |
| F-32 | Konten landing page dari dashboard — admin mengubah teks section landing page yang memang diatur sebagai konten (misal teks campaign kalau aktif, FAQ, dan teks dasar lain yang ditandai bisa diubah) dari menu Konten & Harga (Section 6.2 menu 10), tanpa ubah kode | Should Have | Admin |
| F-33 | Aksi cepat order — dari daftar Order, admin bisa membuka chat WhatsApp pelanggan, membuka halaman tracking / invoice order itu, dan menyalin kode order, tanpa membuka detail order dulu (Section 6.2 menu 2) | Could Have | Admin |
| F-34 | Batal otomatis lewat batas bayar — sistem mengubah order yang belum dibayar melewati 1x24 jam sejak dibuat menjadi Batal, dan mengembalikan kuota kode promo yang terpakai oleh order itu | Must Have | Sistem |

Catatan untuk F-15, F-26, dan F-27: testimoni hanya boleh ditampilkan jika benar-benar ada, berasal dari order yang Selesai, dan sudah disetujui admin. Testimoni tidak boleh dikarang, dan mengirim formulir testimoni adalah izin tampilnya — tidak ada izin terpisah yang perlu dikejar admin.

### 6.1 Isi minimum landing page

Navbar: kiri logo Nikahiya.id; tengah Beranda, Produk, Cara Order, FAQ; kanan **Kontak**. Klik Kontak scroll ke footer (kontak lengkap hanya ada di footer). Tidak ada tombol lain di navbar. Di HP, menu masuk ke hamburger.

1. Hero: badge "Dibuat Khusus Untuk Kamu", headline "Bantu Sambut Tamu Sebelum Datang", sub "Kami buatkan undangan digital premium dengan nama tamu personal dan RSVP real-time, siap 2x24 jam setelah data lengkap, maks. 2 revisi.", tombol Lihat Tema (masuk ke section Produk) dan Konsultasi WA. Mockup HP: 1 layar saja, ukuran patokan 390x844, menampilkan cover Azure Modern yang terbuka dengan nama tamu di sampul. Layar RSVP dan countdown tidak ikut di Hero; keduanya tampil di section penjelasan di bawah Hero. Di bawah CTA ada trust strip berisi fakta yang bisa dicek: "2x24 jam · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar via QRIS". Tidak ada angka achievement / pencapaian yang dikarang di Hero atau di mana pun di site; angka asli baru boleh tampil setelah ada data order nyata, lengkap dengan periode / tanggalnya. Copy lengkapnya di copy.md.
2. Penjelasan singkat: undangan sebagai salam pertama ke tamu, bukan sekadar link berisi tanggal dan lokasi.
3. Kenapa Nikahiya — 4 poin, urut tetap seperti ini (copy lengkapnya di copy.md, tiap poin 1–2 kalimat konkret):
   - Dibuat khusus untuk kalian, bukan template yang dipakai ulang (dikerjakan per order)
   - Tamu disambut dengan namanya, sebelum hari H (nama tiap tamu tampil di cover undangan)
   - Semua yang perlu ada, dalam satu tautan (RSVP real-time, galeri, musik, peta, countdown, love story)
   - Jelas dari awal: harga, waktu, dan revisi (Rp219.000, lunas via QRIS, jadi 2x24 jam setelah data lengkap, revisi maks 2x)
4. Katalog atau preview template, mengarah ke halaman katalog. Tiap produk tampil sebagai satu card (Section 5.2); tidak ada halaman detail produk. Penempatan card: grid biasa, tampil 9 produk pertama, tombol Show More hanya muncul kalau produk sudah lebih dari 9.
5. Harga, persis mengikuti Section 5. Tidak ada promo yang tampil secara default; harga dan campaign (kalau admin mengaktifkannya) tampil di card produk dan checkout, mengikuti BR-01 dan BR-02.
6. Cara order dalam langkah singkat: pilih theme, klik Beli, checkout 3 langkah (Data, Bayar, Selesai), bayar lunas via QRIS dalam 1x24 jam, kirim data, undangan dikerjakan. Konsultasi tetap ditawarkan sebagai jalur terpisah lewat WhatsApp.
7. Testimoni: card testimoni yang sudah disetujui admin (Section 5.3). Section ini hanya muncul jika sudah ada testimoni yang disetujui; sebelum itu section ini tidak ada di halaman.
8. Pertanyaan yang sering diajukan: 5 pertanyaan, ditampilkan sebagai accordion.
9. CTA akhir: header "Siap Disambut Sebelum Datang?", sub "Pilih temamu, bayar lunas via QRIS, link jadi 2x24 jam.", dua tombol Beli Sekarang (masuk ke section Produk, lanjut checkout dari card) dan Konsultasi WA.
10. Footer: logo dan tagline, link Beranda / Produk / Cara Order / FAQ, kontak lengkap (WhatsApp 0877-2314-3269, Gmail nikahiya.id@gmail.com, Instagram @nikahiya.id, Facebook Nikahiya ID, Threads @nikahiya.id), catatan pembayaran via QRIS, dan copyright.

### 6.2 Kerangka dashboard admin

Dashboard adalah alat kerja harian Nikahiya sebagai admin tunggal. Prinsipnya: semua antrean yang butuh aksi admin (verifikasi pembayaran, moderasi testimoni, order baru) terlihat dari Ringkasan tanpa harus membuka satu per satu menu, istilah status di dashboard sama persis dengan istilah di checkout, invoice, dan copy.md, dan tidak ada aksi admin yang mengubah isi data pelanggan (rating / ulasan testimoni tidak bisa diedit, lihat BR-18). Login wajib untuk semua menu di section ini (F-06, NFR-05).

Susunan menu, urut seperti tampil di dashboard:

**1. Ringkasan** — Tujuan: melihat kondisi usaha hari ini dalam sekali lihat, dan tahu antrean apa yang menunggu. Isi utama: jumlah order baru, order dikerjakan, order selesai, order menunggu verifikasi pembayaran, testimoni menunggu persetujuan, pemasukan terverifikasi hari ini dan bulan ini, campaign yang sedang aktif (kalau ada, beserta sisa kuotanya), dan daftar order terbaru. Aksi: klik kartu hitungan / antrean untuk lompat ke menu terkait dengan filter yang sudah terpasang; tidak ada pengubahan data dari menu ini. Data terkait: orders, payments, testimonials, promo_codes / campaign.

**2. Order** — Tujuan: mengelola semua order dari masuk sampai Selesai. Isi utama: tabel order (kode order, nama pelanggan, nomor WhatsApp, theme, tanggal acara, total bayar, status order, status pembayaran, batas bayar, tanggal dibuat) dengan pencarian nama / WhatsApp / kode order / nomor invoice dan filter status order dan status pembayaran (F-12). Aksi: buka detail order; ubah status order mengikuti Section 5.1; aktifkan kembali order yang batal otomatis; catat catatan admin; buat order manual untuk jalur konsultasi WhatsApp (F-24); aksi cepat — buka chat WhatsApp pelanggan, buka halaman tracking / invoice, salin kode order (F-33); batalkan order. Data terkait: orders, customers, templates, payments, invoices.

**3. Pembayaran** — Tujuan: memverifikasi bukti bayar supaya tidak ada pembayaran yang tercecer atau salah cocok. Isi utama: antrean pembayaran berstatus Bukti Diunggah (bukti bayar, nominal, waktu unggah, kode order dan nama pelanggan asalnya), riwayat pembayaran terverifikasi dan ditolak. Aksi: lihat bukti bayar ukuran penuh; Setujui — status pembayaran jadi Lunas / Terverifikasi dan waktu verifikasi tercatat (F-18); Tolak — pelanggan diminta unggah ulang / hubungi admin via WhatsApp; cocokkan nominal dengan total bayar order sebelum menyetujui. Data terkait: payments, orders, invoices.

**4. Produk** — Tujuan: mengelola katalog theme yang dijual. Isi utama: daftar produk / theme (cover, nama theme, slug, harga global yang berlaku, link demo, status aktif, urutan tampil). Produk pertama yang sudah ada: Azure Modern (`01-azure-modern`, demo https://nikahiya-template-1.pages.dev). Aksi: tambah produk, ubah nama / cover / deskripsi / link demo / badge (hanya badge yang diisi di data produk), aktifkan / nonaktifkan, atur urutan tampil. Produk yang nonaktif tidak tampil di katalog publik. Data terkait: templates, testimonials (untuk rating terhitung, F-28).

**5. Promo / Campaign** — Tujuan: mengatur campaign dan kode promo; secara default tidak ada campaign yang aktif (BR-02). Isi utama: daftar campaign (nama, kode, jenis dan nilai potongan, periode, kuota dan kuota terpakai, status aktif). Aksi: buat campaign baru, ubah campaign, aktifkan / nonaktifkan, lihat pemakaian per campaign. Campaign yang aktif otomatis tampil sebagai disc di card produk dan bisa dipakai di checkout (F-17, F-23); campaign yang tidak aktif tidak tampil di mana pun di site publik. Data terkait: promo_codes, orders.

**6. Pelanggan** — Tujuan: database pelanggan untuk pengerjaan dan broadcast berikutnya (BR-15). Isi utama: daftar pelanggan dari semua order (nama, nomor WhatsApp, email, theme yang dipesan, status pembelian, jumlah order, tanggal order terakhir), bisa dicari dan difilter per theme dan status (F-21). Aksi: lihat riwayat order satu pelanggan; ekspor daftar / segmen nomor WhatsApp untuk broadcast manual di WhatsApp (F-25). Tidak ada pengiriman broadcast dari dalam dashboard untuk rilis awal. Data terkait: customers, orders.

**7. Invoice** — Tujuan: melihat dan membagikan invoice yang dibuat otomatis per order (BR-13, F-19). Isi utama: daftar invoice (nomor invoice, kode order, nama pelanggan, theme, harga, potongan, total bayar, status bayar, tanggal). Aksi: buka / unduh invoice, salin link invoice untuk dibagikan ke pelanggan, buka order terkait. Nomor invoice tidak bisa diubah setelah dibuat. Data terkait: invoices, orders, payments.

**8. Keuangan** — Tujuan: rekap pemasukan sederhana yang selalu cocok dengan pembayaran terverifikasi (BR-14, NFR-10). Isi utama: total pemasukan terverifikasi, jumlah transaksi, rekap per periode (harian / mingguan / bulanan), dan daftar pembayaran terverifikasi penyusun rekapnya (F-22). Aksi: ganti periode rekap; ekspor rekap ke spreadsheet (F-13); klik baris rekap untuk melihat pembayaran / order penyusunnya. Pembayaran belum terverifikasi, ditolak, dan order batal tidak masuk rekap. Data terkait: payments, orders, invoices.

**9. Testimoni** — Tujuan: moderasi testimoni supaya hanya testimoni asli dari order Selesai yang tampil publik (Section 5.3). Isi utama: daftar testimoni dengan penanda jumlah Menunggu Persetujuan dan filter status moderasi (Menunggu Persetujuan, Disetujui, Ditolak, Disembunyikan); tiap baris menampilkan rating, ulasan, nama tampilan, nama pelanggan dan kode order asal, theme, dan tanggal order Selesai. Aksi: Setujui, Tolak, Sembunyikan, Tampilkan Lagi, Atur Urutan tampil, Hapus, Lihat Order (F-27). Admin tidak bisa membuat testimoni manual dan tidak bisa mengedit rating / teks ulasan (BR-18, BR-19). Data terkait: testimonials, orders, customers, templates.

**10. Konten & Harga** — Tujuan: mengubah harga dan teks dasar site tanpa ubah kode (F-10, F-29, F-32). Isi utama: harga global (default Rp219.000, berlaku untuk semua theme), pengaturan tampilan campaign (teks campaign yang aktif, kalau ada), FAQ, dan teks dasar landing page lain yang ditandai bisa diubah. Aksi: ubah harga global — harga baru langsung berlaku di card produk dan checkout untuk order berikutnya (invoice order lama tidak berubah); ubah teks konten; simpan dan lihat pratinjau. Data terkait: site_settings.

**11. Pengaturan** — Tujuan: pengaturan akun dan site yang jarang berubah. Isi utama: akun admin, nomor WhatsApp konsultasi / order, file QRIS yang tampil di halaman pembayaran, kontak footer (WhatsApp, email, Instagram, Facebook, Threads), dan pengaturan dasar site (F-31). Aksi: ganti nomor WhatsApp, unggah / ganti file QRIS, ubah kontak footer, ganti kata sandi admin. File QRIS awal dimasukkan agy ke folder aset project sesuai BR-08; penggantian berikutnya dilakukan dari menu ini. Data terkait: site_settings.

---

## 7. Persyaratan non-fungsional

| Kode | Kategori | Spesifikasi |
| :--- | :--- | :--- |
| NFR-01 | Mobile-first | Tampilan utama dirancang untuk layar HP, termasuk lebar 360px. Versi desktop mengikuti, bukan sebaliknya |
| NFR-02 | Kecepatan | Halaman publik harus ringan dan cepat dibuka di koneksi HP biasa. Gambar dikompres dan dimuat seperlunya |
| NFR-03 | Biaya | Hosting dan database memakai paket gratis selama memungkinkan. Tidak ada layanan berbayar baru tanpa persetujuan Nikahiya |
| NFR-04 | SEO dasar | Setiap halaman publik punya title, meta description, dan Open Graph image agar rapi saat dibagikan ke WhatsApp dan media sosial |
| NFR-05 | Keamanan | Dashboard wajib login. Kunci akses database dan layanan tidak ditulis langsung di kode dan tidak di-commit ke GitHub |
| NFR-06 | Ketersediaan | Site harus bisa diakses lewat domain `nikahiya.my.id` dengan HTTPS |
| NFR-07 | Kemudahan ubah | Harga, campaign, dan daftar template harus bisa diubah admin tanpa bongkar kode, sesuai F-07, F-10, dan F-29 |
| NFR-08 | Bahasa dan nada | Semua teks publik memakai bahasa yang hangat dan jelas untuk pasangan Gen Z, tanpa terdengar seperti tulisan AI generik |
| NFR-09 | Keamanan data pembayaran | Bukti bayar dan data pelanggan hanya bisa dibuka admin yang login. Link cek status / invoice pelanggan memakai kode order yang tidak mudah ditebak dan tidak membuka data pelanggan lain |
| NFR-10 | Konsistensi hitungan | Total harga, potongan promo, dan total bayar lunas dihitung oleh sistem dari satu sumber hitungan yang sama, supaya angka di checkout, invoice, dan rekap keuangan selalu cocok |

### Indikator keberhasilan rilis awal

| Indikator | Target |
| :--- | :--- |
| Site live di domain sendiri | Live sebelum 1 Januari 2027 |
| Demo bisa dibuka dari katalog | 1 produk di katalog terbuka demonya tanpa error |
| Checkout dan pembayaran bisa dipakai | Pelanggan bisa mengisi form checkout, melihat QRIS, dan mengunggah bukti bayar dari HP tanpa error |
| Order masuk tercatat | Semua order Januari tercatat di dashboard, lengkap dengan status pembayaran dan invoice |
| Keuangan tercatat | Semua pemasukan Januari cocok antara daftar pembayaran terverifikasi dan rekap keuangan |
| Testimoni terkendali | Tidak ada testimoni yang tampil di site tanpa berasal dari order Selesai dan disetujui admin di dashboard |
| Target order Januari 2027 | 10 order |

---

## 8. Arsitektur dan tech stack

| Komponen | Pilihan |
| :--- | :--- |
| Framework | Next.js |
| Bahasa | TypeScript |
| Hosting dan deploy | Vercel, paket gratis — deploy otomatis dari GitHub setiap push ke branch `main` |
| Database | Supabase (Postgres), paket gratis — untuk template, pelanggan, order, pembayaran, promo, invoice, testimoni, dan konten |
| Autentikasi admin | Supabase Auth — hanya untuk satu akun admin di rilis awal |
| Penyimpanan file | Supabase Storage — untuk gambar preview template, bukti bayar pelanggan, dan file QRIS pengganti. File QRIS awal dan aset brand statis (logo) disimpan di folder aset project (`assets/` / `public/`) |
| Pembayaran | QRIS manual saja untuk launch, tanpa payment gateway, tanpa transfer bank, tanpa DP. QRIS ditampilkan di web, nominalnya total lunas sekali bayar, bukti bayar diunggah pelanggan, verifikasi manual oleh admin di dashboard |
| Domain | `nikahiya.my.id` — dipasang sebagai custom domain di Vercel |
| Version control | GitHub, repo `heycahya/nikahiya`, branch utama `main` |
| Fondasi project | ECC di folder `.agents/` — profile minimal, target Antigravity, versi 2.2.3 |

### Yang tidak ikut berubah

- 1 produk / template yang sudah ada tetap sebagaimana adanya dan live sebagai demo. Site utama hanya menautkan ke demo itu, tidak membangun ulang produk tersebut ke Next.js di rilis awal.
- Instagram, Threads, dan Facebook Page tetap jadi kanal promosi. Link di bio diganti ke `nikahiya.my.id` setelah site utama selesai dites.
- Clicky tidak dipakai lagi dalam bentuk apa pun setelah site utama live.

### 8.1 Konsep data minimum

```text
templates: id, nama, slug, deskripsi, gambar_preview, link_demo,
           fitur, badge (opsional, hanya diisi kalau badge-nya
           memang diatur untuk produk itu), status_aktif,
           urutan_tampil
        -- harga tidak disimpan per template; semua theme memakai
        -- harga global di site_settings (BR-01)

customers: id, nama, nomor_whatsapp, email,
           sumber_order, dibuat_pada, diubah_pada
        -- satu pelanggan bisa punya lebih dari satu order.
        -- tabel ini adalah database pelanggan untuk broadcast,
        -- bukan akun login pelanggan.

orders: id, kode_order (format Section 5.5), customer_id, template_id,
        nama_mempelai_wanita, nama_mempelai_pria, tanggal_acara,
        harga_awal, promo_code_id, potongan_promo, total_harga,
        total_bayar, status_order, status_pembayaran,
        batas_bayar (dibuat_pada + 1x24 jam),
        catatan_pelanggan, catatan_admin, dibuat_pada, diubah_pada

promo_codes: id, nama_campaign, kode (opsional), deskripsi, jenis_potongan,
             nilai_potongan, kuota, kuota_terpakai,
             berlaku_dari, berlaku_sampai, status_aktif,
             dibuat_pada, diubah_pada

payments: id, order_id, nominal, metode (QRIS),
          bukti_bayar_url,
          status_verifikasi (menunggu / terverifikasi / ditolak),
          diverifikasi_pada, catatan_admin,
          dibuat_pada, diubah_pada

invoices: id, nomor_invoice (format Section 5.5), order_id, payment_id,
          nama_pelanggan, template,
          harga, potongan_promo, total_bayar,
          status_bayar, dibuat_pada

testimonials: id, order_id (unik — satu testimoni per order),
          customer_id, template_id,
          rating (1-5), ulasan (maksimal 300 karakter), nama_tampilan,
          status_moderasi (menunggu_persetujuan / disetujui /
          ditolak / disembunyikan),
          urutan_tampil, dimoderasi_pada,
          dibuat_pada, diubah_pada
        -- testimoni hanya bisa dibuat untuk order yang
        -- status_order-nya Selesai. Tidak ada baris testimoni
        -- tanpa order_id yang valid. Tidak ada kolom foto profil;
        -- avatar inisial dibuat dari nama_tampilan.

site_settings: kunci, nilai
        -- kunci yang dipakai: harga_normal (default 219000),
        -- campaign_aktif_id (boleh kosong — kosong berarti tidak
        -- ada campaign yang tampil), nomor_whatsapp_order,
        -- qris_image_url, petunjuk_pembayaran, kontak_footer,
        -- teks_faq dan teks dasar landing page yang bisa diubah
        -- dari menu Konten & Harga (F-29, F-31, F-32)
```

Catatan konsep data:

- Tidak ada tabel akun login pelanggan dan tabel inventaris di rilis awal.
- Tidak ada tabel pembayaran otomatis dari payment gateway, karena pembayaran hanya QRIS manual (BR-08).
- Tidak ada field tahap pembayaran, karena hanya ada satu pembayaran lunas per order.
- Rekap keuangan di dashboard (F-22) dihitung dari tabel `payments` yang status verifikasinya `terverifikasi`. Tidak perlu tabel akuntansi terpisah di rilis awal.
- Nomor invoice harus unik dan tidak boleh berubah setelah invoice dibuat, termasuk jika ordernya dibatalkan.
- Rating card produk (F-28) tidak disimpan sebagai angka bebas di tabel `templates`. Rating dihitung dari tabel `testimonials` yang `status_moderasi`-nya `disetujui`, dikelompokkan per `template_id`, supaya rating tidak pernah lepas dari testimoni aslinya.

---

## 9. Batasan dan asumsi

### Batasan

- Dikerjakan satu orang, di sela membangun template dan menjalankan promosi. Scope harus realistis terhadap waktu itu.
- Semua layanan memakai paket gratis. Batas paket gratis Vercel dan Supabase adalah batas nyata rilis awal.
- Dashboard bersifat internal dan sederhana. Ini bukan produk SaaS (Software as a Service) untuk dijual ke vendor lain.
- Transaksi ditutup di dalam site lewat checkout dan QRIS, tapi verifikasinya tetap manual oleh admin. Tidak ada konfirmasi pembayaran otomatis.
- QRIS yang dipakai adalah satu QRIS milik Nikahiya. Sistem tidak membedakan pembayaran masuk secara otomatis, jadi pencocokan pembayaran selalu lewat bukti bayar dan verifikasi admin.

### Asumsi

- Calon pengantin membuka site dari HP, kebanyakan dari link Instagram, Threads, atau WhatsApp.
- Satu akun admin cukup karena operatornya hanya Nikahiya sendiri.
- Logo yang dipakai adalah logo yang sudah dibuat Nikahiya: huruf N berbentuk pintu lengkung berwarna cream di atas terracotta `#A4381E`.
- Identitas brand mengikuti Modern Architectural Editorial: terracotta dan cream sebagai warna utama.

---

## 10. Risiko

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Scope dashboard melebar dan menggeser fokus dari template dan launch | Tinggi | Patuhi Section 2. Fitur di luar Must Have ditunda tanpa debat saat pengerjaan |
| Belajar Next.js dan Supabase memakan waktu lebih lama dari perkiraan | Tinggi | Manfaatkan AI coding agent, mulai dari struktur paling sederhana, dan jangan bangun ulang produk yang sudah ada |
| Kuota paket gratis habis atau berubah | Sedang | Jaga halaman tetap ringan, gambar terkompres, dan pantau pemakaian di dashboard Vercel dan Supabase |
| Domain salah arah saat dipindah ke Vercel | Sedang | Tes dengan subdomain atau preview deployment dulu, baru pasang domain utama, dan cek HTTPS |
| Order tercecer karena dicatat di dua tempat, chat dan dashboard | Sedang | Checkout web jadi sumber order utama. Order dari jalur konsultasi WhatsApp wajib diarahkan ke checkout atau dibuat manual di dashboard (F-24) di hari yang sama |
| Campaign kebablasan melewati kuota atau periode yang diatur admin | Sedang | Validasi kode promo, kuota, dan masa berlaku otomatis di checkout (F-17, F-23). Tidak ada campaign yang aktif secara default, jadi risiko ini baru ada setelah admin mengaktifkan campaign (BR-02) |
| Bukti bayar palsu, salah nominal, atau tertukar antar order | Tinggi | Status tidak berubah sebelum admin verifikasi (BR-11). Admin mencocokkan nominal, waktu bayar, dan kode order pada bukti sebelum menyetujui |
| Kode promo disalahgunakan atau dipakai berulang di luar kuota | Sedang | Kuota dan masa berlaku dicek sistem saat checkout (BR-12). Pemakaian tercatat per order dan tidak bisa diedit pelanggan |
| Data pelanggan bocor atau dipakai di luar keperluan usaha | Sedang | Data hanya di dashboard yang wajib login (NFR-09), link invoice memakai kode order yang tidak mudah ditebak, dan data tidak ditampilkan publik |
| Pelanggan bingung karena ada dua jalur, beli di web dan konsultasi di WhatsApp | Sedang | Kedua tombol diberi label yang beda jelas di semua halaman: Beli Sekarang untuk checkout, Konsultasi Dulu untuk WhatsApp |
| Pelanggan keberatan bayar lunas di awal sebelum lihat hasil | Sedang | Jelaskan di landing page dan FAQ bahwa pembayaran lunas di awal bikin prosesnya simpel, pengerjaan langsung mulai setelah data lengkap, dan revisi tetap jelas aturannya (maksimal 2x) |
| Pelanggan lupa bayar sampai lewat batas 1x24 jam | Sedang | Batas bayar tampil jelas di halaman pembayaran, order batal otomatis bisa diaktifkan kembali admin dari dashboard jika pelanggan menghubungi lewat WhatsApp (BR-10) |
| Testimoni palsu atau testimoni dari orang yang tidak pernah order | Sedang | Formulir testimoni hanya ada di halaman tracking order yang sudah Selesai dan terikat ke kode order (BR-17), tidak tampil sebelum disetujui admin (BR-18), dan admin tidak bisa membuat testimoni manual (BR-19) |
| Testimoni negatif atau tidak pantas tampil tanpa sengaja | Rendah | Tidak ada testimoni yang tampil otomatis; semua masuk antrean Menunggu Persetujuan dulu, dan yang sudah tampil pun bisa disembunyikan admin kapan saja (F-27) |

---

## 11. Fase rilis

| Fase | Isi | Waktu |
| :--- | :--- | :--- |
| Fase 0 — Fondasi | Repo `heycahya/nikahiya` dibuat, ECC terinstall di `.agents/`, aset logo dan file QRIS dimasukkan ke folder aset project, PRD final ini menjadi acuan pembangunan | Desember 2026, sudah berjalan |
| Fase 1 — MVP | Setup Next.js + TypeScript, landing page, katalog (kartu produk + Preview + Beli, tanpa halaman detail), checkout web 3 langkah dengan form input data checkout, pembayaran QRIS lunas + unggah bukti + batas bayar 1x24 jam + batal otomatis, kode promo, invoice otomatis, dashboard admin Must Have sesuai kerangka Section 6.2 (Ringkasan, Order, Pembayaran, Produk, Promo / Campaign, Pelanggan, Invoice, Keuangan, Testimoni, Konten & Harga, Pengaturan), formulir testimoni di halaman tracking untuk order Selesai, dan section Testimoni di landing page (tersembunyi sampai ada testimoni yang disetujui), deploy ke Vercel | Desember 2026, sebelum launch |
| Fase 2 — Launch | Domain `nikahiya.my.id` terpasang, alur checkout sampai pembayaran lunas dites penuh dari HP, link bio Instagram diganti ke `nikahiya.my.id`, site live tanpa promo default, Clicky ditinggalkan sepenuhnya; campaign pertama diinput Nikahiya dari dashboard kapan saja kalau dibutuhkan (BR-02) | Mulai 1 Januari 2027 |
| Fase 3 — Stabilkan | Perbaikan dari order nyata Januari, fitur Should Have yang terbukti dibutuhkan (termasuk cek status order dan persiapan broadcast). Testimoni pertama yang masuk dimoderasi dari dashboard; rating card produk mulai tampil setelah ada yang disetujui | Januari 2027 |
| Fase 4 — Tumbuh | Template baru, fitur Could Have, dan pertimbangan menambah transfer bank sebagai metode pembayaran tambahan jika banyak pelanggan memintanya, hanya jika order dan waktu mendukung | Setelah Januari 2027 |

Tidak ada fase yang menjanjikan tanggal harian yang rinci di dokumen ini. Jadwal harian diatur terpisah saat pengerjaan, mengikuti sisa waktu menuju 1 Januari 2027.

---

## 12. Panduan untuk AI coding agent

Bagian ini dibaca pertama oleh Antigravity (agy) atau AI coding agent lain sebelum mengerjakan project ini. Konteks di dokumen ini adalah sumber kebenaran. Agent tidak boleh mengasumsikan pengetahuan di luar dokumen ini dan repo.

Prinsip wajib:

1. Jangan mengubah brand, tagline, harga, promo, dan aturan bisnis di Section 5.
2. Jangan menyambungkan, memindahkan, atau mengubah domain dan DNS tanpa instruksi eksplisit dari Nikahiya.
3. Jangan menambahkan framework, layanan berbayar, atau dependensi besar di luar Section 8 tanpa persetujuan.
4. Jangan mengarang testimoni, angka penjualan, dan detail QRIS. File QRIS asli diberikan Nikahiya; tugas agent adalah memasukkan file itu ke folder aset project dan menampilkannya di halaman pembayaran, bukan membuat QRIS sendiri.
5. Jangan menambahkan payment gateway dan jangan menambahkan transfer bank / nomor rekening sebagai metode pembayaran. Pembayaran hanya QRIS manual lunas sekali bayar sesuai BR-08 sampai BR-11. Jangan membuat pembayaran terlihat terverifikasi otomatis. Jangan menambahkan sistem DP / pembayaran bertahap.
6. Jangan mengubah hitungan harga, potongan promo, dan total bayar lunas di luar BR-01 sampai BR-21 dan NFR-10.
7. Setiap halaman publik wajib mobile-first dan dites di lebar 360px, termasuk halaman checkout, pembayaran, dan invoice.
8. Kerjakan per langkah yang diperintahkan. Jangan melebar ke langkah berikutnya sebelum diminta.
9. Setelah selesai satu langkah, laporkan hasilnya secara ringkas: file yang dibuat atau diubah, dan hasil tesnya.
10. Jika implementasi mengubah keputusan di dokumen ini, update dokumen ini di commit yang sama.
11. Tidak ada halaman detail produk. Preview membuka link demo di tab baru langsung dari card, Beli langsung masuk checkout 3 langkah. Jangan membuat halaman detail, halaman tengah, atau langkah tambahan di antara card dan checkout.
12. Testimoni mengikuti Section 5.3 persis: tidak ada formulir testimoni publik, tidak ada seed / contoh testimoni di database atau di tampilan, tidak ada testimoni yang tampil tanpa status Disetujui, dan rating produk hanya boleh dihitung dari testimoni yang disetujui. Jangan membuat akun / order contoh untuk mendemokan testimoni di site produksi.
13. Jangan menyambungkan atau mempertahankan Clicky. Site ini menggantikannya sepenuhnya.

Tech stack ringkas: Next.js + TypeScript, Vercel (gratis), Supabase (Postgres + Auth + Storage, gratis), GitHub repo `heycahya/nikahiya`, domain `nikahiya.my.id`, ECC di `.agents/`.
