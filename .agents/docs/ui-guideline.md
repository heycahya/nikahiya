# UI Guideline (Blueprint Komponen Riil) — Nikahiya.id v1.0

Dokumen ini melengkapi [design.md](design.md) (`v2.0`) dan [copy.md](copy.md) (`v2.0`). Jika `design.md` mendefinisikan *token visual*, **`ui-guideline.md` mendefinisikan bentuk UI riil per section & komponen** agar implementasi selalu terasa utuh, bernyawa, modern, mudah dipindai, dan tidak pernah tampak kosong atau kaku.

---

## 1. Struktur & Pacing Landing Page

Section `Penjelasan singkat / IntroSection` **dihapus** dari landing page agar pengunjung langsung melihat produk dan keunggulannya setelah Hero. Urutan section landing page:

1. **Navbar** — Permukaan `#FFFFFF` (terpisah tegas dari latar Hero `#F8F7F4`), sticky top dengan shadow halus saat scroll.
2. **Hero Section (`#beranda`)** — Latar `#F8F7F4`, 1 komposisi utuh di atas fold desktop (`1280×800`) dan rapi di mobile (`360px`).
3. **Kenapa Nikahiya** — Latar `#FFFFFF`, 4 kartu terpisah (*per-card*) dengan ikon Material 3.
4. **Produk / Katalog (`#produk`)** — Latar `#F8F7F4`, showcase kartu produk dengan cover asli `Azure Modern` + blok ringkas harga/ketentuan.
5. **Cara Order (`#cara-order`)** — Latar `#FFFFFF`, 4 step cards terstruktur dengan alur visual jelas + strip Konsultasi WA.
6. **Kata Mereka (`#testimoni`)** — Latar `#F8F7F4` (hanya dirender jika testimoni `Disetujui > 0`; disembunyikan penuh jika `0`).
7. **FAQ (`#faq`)** — Latar `#F8F7F4`, split header & daftar accordion card `#FFFFFF` dengan animasi smooth.
8. **CTA Akhir** — Latar `#FFFFFF` membungkus banner rounded Terracotta berdimensi.
9. **Footer (`#footer`)** — Latar gelap `#181615`, logo cream, navigasi, 5 kontak ber-ikon, copyright standar, dan kredit personal + `@heycahya`.

---

## 2. Anatomi Detail Per Komponen & Section

### A. Navbar (`sticky top-0 z-40`)
- **Kontras permukaan wajib:** Selalu gunakan latar **Pure White `#FFFFFF`** (saat di paling atas) dan `#FFFFFF/95` + `backdrop-blur-md` + `shadow-sm` (ketika `window.scrollY > 8`) agar terpisah tegas dari `#F8F7F4` di Hero.
- **Tinggi:** `64px` (mobile) / `68px` (desktop), dengan bottom hairline `1px solid #E5E0D8`.
- **Komposisi Desktop (`>= 768px`):** Grid 3 jalur (`1fr auto 1fr`) agar link navigasi (`Beranda`, `Produk`, `Cara Order`, `FAQ`) benar-benar di tengah optik; sisi kanan menampilkan tombol `Kontak` bergaya secondary crisp (`#FFFFFF`, border `#E5E0D8`, hover border `#A3381E`). Semua link `min-h-[44px] min-w-[44px]`.
- **Komposisi Mobile (`360px`):** Logo horizontal terracotta di kiri; tombol toggle menu berlabel **`Menu`** / **`Tutup`** + ikon Material `menu` / `close` (`min-h-[44px]`). Drawer terbuka ke bawah berlatar `#FFFFFF` dengan transisi tinggi + opacity mulus via `AnimatePresence`.

### B. Hero Section (`#beranda`) — 1 Komposisi Utuh
- **Prinsip utama:** Kiri (copy + CTA + trust strip) dan kanan (mockup HP asli) **harus terasa berada di 1 panggung yang sama**, bukan dua kotak terpisah di atas kanvas polos.
- **Wadah Panggung Hero:** Di atas `#F8F7F4`, gunakan komposisi `rounded-3xl` berbingkai halus (mis. container subtle gradient/radial highlight atau integrated visual backdrop yang menghubungkan area teks dan showcase HP) atau grid seimbang `12` kolom di mana showcase kanan memakai stage visual yang menyatu harmonis.
- **Kolom Kiri (`lg:col-span-7`):**
  1. **Badge atas:** Pill bersih `#FFFFFF` + border `#E5E0D8` + ikon Material `verified` (atau dot Terracotta statis `18px` kecil? Tidak — pakai ikon Material `verified` ukuran `16px` warna `#A3381E`) + teks `copy.heroBadge`.
  2. **Headline (`<h1>`):** `Poppins` `700`, `clamp` / `32px -> 46px–48px`, `line-height: 1.1`, `text-wrap: balance`, warna `#18181B`.
  3. **Subheadline:** `Plus Jakarta Sans`, `16px–17px`, maksimal ~`52ch`, warna `#3F3F46`.
  4. **Tombol CTA:**
     - Primer (`.btn-primary`, `#A3381E`): `Lihat Tema` + ikon Material `arrow_downward` (`18px`).
     - Sekunder (`.btn-secondary`, `#FFFFFF` border `#E5E0D8`): `Konsultasi WA` + ikon chat SVG/`forum` (`18px`).
  5. **Trust Strip:** Baris item fakta layanan (5 poin dipisah atau dirangkai sebagai micro-items ber-ikon Material `15px` warna `#A3381E` / `#63636B`: `schedule`, `edit`, `person`, `check_circle`, `qr_code_2`), bebas dot yatim di awal baris baru.
- **Kolom Kanan (`lg:col-span-5`):**
  - Render `<Image src="/assets/images/hero-mockup-azure-modern.webp" priority ... />` — aset screenshot asli demo `Azure Modern` (`01-azure-modern`) di dalam frame HP modern ramping dengan ambient shadow lembut. **Dilarang menggambar ulang mockup HP dengan div HTML/CSS.**

### C. Kenapa Nikahiya — Layout Per-Card Modern
- **Latar Section:** `#FFFFFF`, padding `py-14 md:py-24`.
- **Header:** Judul section `Kenapa Nikahiya` (`Poppins` `26px -> 34px` bold) dengan subjudul pendek opsional atau jarak rapi (`mb-8 md:mb-10`).
- **Grid Kartu:** `grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6` (**4 kartu terpisah per card**, jangan disatukan ke dalam kotak matriks menempel!).
- **Anatomi Tiap Kartu:**
  - Permukaan `#FFFFFF`, `rounded-2xl`, `border border-[#E5E0D8]`, `p-6 md:p-7`, `shadow-xs`, transisi hover `-translate-y-1 shadow-md border-[#E6BFA9]`.
  - **Baris atas kartu:** Tile ikon Material 3 (`44×44px`, `rounded-xl`, latar `#FDF1EC`, ikon `#A3381E` ukuran `22px`) di kiri, indeks monospace halus (`01`..`04`, `#71717A`) di kanan.
    - `01` → `design_services`
    - `02` → `waving_hand`
    - `03` → `link`
    - `04` → `receipt_long`
  - **Judul (`<h3>`):** `Poppins` semibold `18px`, `#18181B`, jarak `mt-5`.
  - **Deskripsi:** `Plus Jakarta Sans` `15px`, `#3F3F46`, `mt-2`.

### D. Produk / Katalog (`#produk`) & Product Card
- **Latar Section:** `#F8F7F4`, `border-y border-[#E5E0D8]`, `py-14 md:py-24`.
- **Tata Letak:**
  - Header section kiri + subtitle + conditional campaign banner (hanya tampil jika `activeCampaign !== null`).
  - **Saat launch 1 produk (`templates.length === 1`):** Tampilkan kartu showcase secara proporsional di desktop (kolom header + ringkasan jaminan harga di kiri, Product Card berkelas `max-w-[520px]` di kanan — urutan DOM tetap Header → Card → Info Harga agar mobile & tablet terbaca alami!), sedangkan saat `templates.length > 1` otomatis pakai grid `2`/`3` kolom dan tombol `Show More` hanya muncul jika `> 9` (PRD Section 5.2).
- **Anatomi `ProductCard`:**
  - Card putih `#FFFFFF`, `rounded-2xl`, `border border-[#E5E0D8]`, `overflow-hidden`, `shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300`.
  - **Cover (`16:10`):** Full-bleed di atas atau inset tipis `p-3 pb-0` ber-radius `12px`, gambar asli `/assets/images/cover-azure-modern.webp`, hover scale `1.03` smooth.
  - **Body Card (`p-5 sm:p-6`):** Urutan isi dari atas ke bawah wajib patuh PRD Section 5.2:
    1. *Badge* (kondisional jika diisi)
    2. *Disc* (kondisional jika campaign aktif)
    3. *Rating* (kondisional jika ulasan disetujui `>= 1`, ikon Material `star` `FILL=1` / SVG `#A3381E` + angka + jumlah ulasan)
    4. *Nama Theme* (`Poppins` `20px–22px` bold `#18181B`) + *Harga* (`JetBrains Mono` / `Poppins` `22px` bold `tabular-nums`, plus harga coret jika promo aktif)
    5. *Aksi CTA (`grid grid-cols-2 gap-3`)*:
       - `Preview` (`btn-secondary`, ikon Material `open_in_new`, `target="_blank" rel="noopener noreferrer"`)
       - `Beli` (`btn-primary`, ikon Material `arrow_forward`, langsung ke `/checkout?theme=<slug>`)
- **Blok Informasi Harga Resmi:** Disajikan sebagai panel putih bersih berisi 4 poin garansi ringkas ber-ikon Material 3 (`qr_code_2`, `schedule`, `edit`, `event_available`) disertai teks resmi harga & ketentuan di [copy.md](copy.md) — tidak berupa satu kotak paragraf kaku.

### E. Cara Order (`#cara-order`) — Redesign UX Alur Langkah
- **Latar Section:** `#FFFFFF`, `py-14 md:py-24`.
- **Struktur Visual (UX-First):**
  - Header `Cara Order` + subjudul di atas.
  - **4 Step Cards ber-elevasi** (`grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4`), latar `#F8F7F4` yang terangkat jadi `#FFFFFF` saat hover (`shadow-md`), masing-masing berisi:
    - Baris atas: Icon container `44×44px` (`bg-white border border-[#E5E0D8]` + ikon Material `palette`, `qr_code_2`, `edit_note`, `celebration` warna `#A3381E`) + pill langkah (`01`..`04`) + ikon panah transisi tipis (`arrow_forward`) pada desktop untuk langkah `01`–`03`.
    - Judul langkah (`Poppins` semibold `16px–17px`) + deskripsi singkat (`Plus Jakarta Sans` `14px`).
  - **Kartu Konsultasi WA di bawah langkah:** Card horizontal `#F8F7F4` ber-border `#E5E0D8` dengan ikon Material `chat` + teks ajakan santai + tombol `Konsultasi WA` yang nyaman ditekan (`min-h-[44px]`, full width di `360px`).

### F. FAQ (`#faq`) — Smooth Motion Accordion
- **Latar Section:** `#F8F7F4`, `border-t border-[#E5E0D8]`, `py-14 md:py-24`.
- **Layout:** Split 12 kolom di desktop (`lg:col-span-4` judul `FAQ` + teks pengantar singkat & ikon `help`; `lg:col-span-8` tumpukan kartu accordion `#FFFFFF` ber-jarak `gap-3`).
- **Interaksi & Motion:**
  - Setiap item berupa card `#FFFFFF` `rounded-xl` dengan border `#E5E0D8` (`border-[#A3381E]/40 shadow-sm` saat terbuka).
  - Isi jawaban **wajib dianimasikan smooth** menggunakan `motion` (`AnimatePresence` + `height: 0 ↔ auto`, `opacity: 0 ↔ 1`, `duration: 0.28`) sehingga tidak muncul/hilang secara patah.
  - Ikon toggle menggunakan Material `expand_more` di dalam lingkaran lembut yang berputar `180deg`.

### G. CTA Akhir
- **Latar Section:** `#FFFFFF`, `py-14 md:py-24`.
- **Kartu Banner:** `rounded-3xl`, gradient hangat Terracotta (`from-[#A3381E] via-[#96311A] to-[#7A2512]`), `shadow-lg`, garis tepi dalam halus, dan motif siluet gapura samar.
- **Tombol:**
  - Primer: `Beli Sekarang` (`bg-white text-[#18181B]`, ikon Material `arrow_upward` atau `shopping_bag`).
  - Sekunder: `Konsultasi WA` (`bg-white/10 border border-white/40 text-white hover:bg-white/20`).

### H. Footer (`#footer`)
- **Latar Section:** Deep Charcoal Espresso `#181615`, teks utama `#FAFAF9`, teks lembut `#D6CEC8`.
- **3 Kolom Utama (Desktop `12 col`):**
  1. **Brand (`md:col-span-5`):** Logo cream horizontal (`loading="eager"`), tagline `"Disambut Sebelum Datang."`, badge `"Pembayaran via QRIS"` dengan ikon Material `qr_code_2`.
  2. **Navigasi (`md:col-span-3`):** Link `Beranda`, `Produk`, `Cara Order`, `FAQ` (`min-h-[44px] min-w-[44px]`).
  3. **Kontak (`md:col-span-4`):** Daftar 5 kanal resmi (`WhatsApp`, `Gmail`, `Instagram`, `Facebook`, `Threads`), masing-masing punya **ikon 18px** yang jelas (SVG brand monokrom + Material `mail`) di sebelah kiri teks, `min-h-[44px]`.
- **Baris Bawah Footer:** Dipisah garis atas tipis (`border-white/10 pt-6`):
  - Kiri: `© 2026 Nikahiya.id. All rights reserved.`
  - Kanan: `Crafted with love & coffee · by ` + tautan **`@heycahya`** (`https://instagram.com/heycahya`, `target="_blank" rel="noopener noreferrer"`, `min-h-[44px]`).

---

## 3. Aturan Animasi Section-by-Section (`motion/react`)

| Target | Animasi | Timing & Guard |
| :--- | :--- | :--- |
| **Root Wrapper (`MotionProvider`)** | `<MotionConfig reducedMotion="user">` | Mematikan transform/spring jika OS/browser set `prefers-reduced-motion: reduce` |
| **Navbar** | Transisi latar & `shadow-sm` saat `scrollY > 8`, Mobile Drawer `height + opacity` | `duration: 0.24s`, ease `[0.22, 1, 0.36, 1]` |
| **Hero Elements** | Masuk bertahap ringan (`y: 16 -> 0`, `opacity: 0 -> 1`), mockup `scale: 0.97 -> 1` | Langsung jalan saat load (`0s`, `0.08s`, `0.16s`), selesai dalam `0.6s` |
| **Tiap Section Landing (`RevealSection`)** | Scroll-triggered section transition (`y: 22 -> 0`, `opacity: 0 -> 1`) | `viewport={{ once: true, amount: 0.12 }}`, `duration: 0.5s` |
| **Kartu Why, Cara Order & Katalog** | `StaggerContainer` + `StaggerItem` | `staggerChildren: 0.08`, kartu naik `y: 18 -> 0` |
| **Hover Kartu & Tombol** | Card lift `-4px` + shadow naik; tombol spring press `scale(0.985)` | `duration: 0.2s` CSS/Motion tanpa lag |
| **Accordion FAQ** | `AnimatePresence` + `height: 0 <-> auto` + `opacity` + chevron `rotate(180deg)` | `duration: 0.28s`, ease `[0.22, 1, 0.36, 1]` |
