---
name: Nikahiya.id Design System
version: "1.0"
adoptedFrom: "VoltAgent/awesome-design-md (claude) + Nikahiya Brand Guidelines v1.0"
description: >-
  Warm Modern Editorial meets Crisp Swiss Digital Precision for Nikahiya.id —
  landing page, template catalog, 3-step QRIS checkout, order tracking, and
  single-admin dashboard. Anchored on Warm Cream (#F6EDD9), Terracotta Rust
  (#A3381E), Soft Clay (#E6BFA9), and Deep Mahogany (#2B140E) with Switzer +
  Plus Jakarta Sans typography and mobile-first 360px execution.

colors:
  primary: "#A3381E"
  primary-active: "#862C16"
  primary-soft: "#F2DFD5"
  primary-disabled: "#DECBB8"
  accent-clay: "#E6BFA9"
  ink: "#2B140E"
  body: "#432820"
  muted: "#5E463F"
  muted-soft: "#735A52"
  hairline: "#DDD0B8"
  hairline-soft: "#EAE0CB"
  canvas: "#F6EDD9"
  surface-soft: "#FAF5EA"
  surface-card: "#EFE3CA"
  surface-strong: "#E5D5B6"
  surface-dark: "#2B140E"
  surface-dark-elevated: "#3B1D15"
  on-primary: "#FFFFFF"
  on-dark: "#F6EDD9"
  on-dark-soft: "#E6BFA9"
  mono-dark: "#111111"
  mono-light: "#FFFFFF"
  success: "#2E6F40"
  success-surface: "#E3EFE6"
  warning: "#A66314"
  warning-surface: "#F6E9D2"
  error: "#B42318"
  error-surface: "#F9E2E0"
  info: "#3B5998"
  info-surface: "#E5EAF5"

typography:
  display-xl:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "48px (mobile 360px: 32px)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  display-lg:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "36px (mobile 360px: 26px)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  display-md:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "28px (mobile 360px: 22px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title-lg:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  title-md:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  title-sm:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0"
  body-md:
    fontFamily: "'Plus Jakarta Sans', 'Switzer', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0"
  body-sm:
    fontFamily: "'Plus Jakarta Sans', 'Switzer', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
  caption:
    fontFamily: "'Plus Jakarta Sans', 'Switzer', sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"
  caption-uppercase:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.08em"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0"
  button:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: "0"
  nav-link:
    fontFamily: "'Switzer', 'Plus Jakarta Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"

rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  frame: "28px"
  pill: "9999px"

spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
  section-mobile: "56px"
  section-desktop: "88px"

components:
  top-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    borderBottom: "1px solid {colors.hairline}"
    typography: "{typography.nav-link}"
    height: "64px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    minHeight: "44px"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
  button-primary-disabled:
    backgroundColor: "{colors.primary-disabled}"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    minHeight: "44px"
  button-secondary-on-dark:
    backgroundColor: "{colors.surface-dark-elevated}"
    textColor: "{colors.on-dark}"
    border: "1px solid {colors.accent-clay}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    minHeight: "44px"
  button-on-terracotta:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    minHeight: "44px"
  hero-band:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.display-xl}"
  phone-mockup-frame:
    backgroundColor: "{colors.surface-dark}"
    borderColor: "{colors.surface-dark-elevated}"
    rounded: "{rounded.frame}"
    referenceViewport: "390x844"
  feature-card:
    backgroundColor: "{colors.surface-card}"
    border: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px (desktop 32px)"
  product-card:
    backgroundColor: "{colors.surface-soft}"
    border: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  testimonial-card:
    backgroundColor: "{colors.surface-soft}"
    border: "1px solid {colors.hairline}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  checkout-stepper:
    backgroundColor: "{colors.surface-card}"
    activeColor: "{colors.primary}"
    inactiveColor: "{colors.muted-soft}"
    rounded: "{rounded.lg}"
  qris-payment-card:
    backgroundColor: "{colors.surface-soft}"
    border: "1px solid {colors.hairline}"
    rounded: "{rounded.lg}"
    padding: "24px"
  text-input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    border: "1px solid {colors.hairline}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
    minHeight: "44px"
  text-input-focused:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    borderColor: "{colors.primary}"
    focusRing: "0 0 0 3px rgba(163, 56, 30, 0.16)"
  badge-pill:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  badge-terracotta:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption-uppercase}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  cta-band-terracotta:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
  footer:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.on-dark}"
    mutedTextColor: "{colors.on-dark-soft}"
    typography: "{typography.body-sm}"
  admin-shell:
    backgroundColor: "{colors.surface-soft}"
    sidebarBackground: "{colors.canvas}"
    borderColor: "{colors.hairline}"
---

# Design System — Nikahiya.id

Dokumen ini adalah panduan desain UI resmi untuk seluruh permukaan **Nikahiya.id** (landing page, katalog template, checkout 3 langkah, tracking & invoice, serta dashboard admin 11 menu). Strukturnya mengadopsi sistem editorial **`claude` (`VoltAgent/awesome-design-md`)** yang diselaraskan penuh dengan identitas brand **Nikahiya.id** (*Warm Modern Editorial × Crisp Swiss Digital Precision*), [prd.md](prd.md), dan [copy.md](copy.md).

---

## 1. Visual Theme & Atmosphere

Nikahiya.id memadukan **kehangatan editorial pernikahan modern** dengan **presisi produk digital**. Berbeda dari etalase undangan generik yang memakai pastel klise, cincin, atau gradasi biru-ungu template SaaS, seluruh antarmuka berdiri di atas kanvas **Warm Cream (`#F6EDD9`)** dengan aksen tegas **Terracotta Rust (`#A3381E`)** dan tinta hangat **Deep Mahogany (`#2B140E`)**.

### Tiga Mode Permukaan (Surface Rhythm)

Seperti sistem `claude`, ritme visual halaman terbentuk dari pergantian blok warna dan batas tipis `1px` tanpa ketergantungan pada drop shadow berat:

1. **Warm Cream Canvas (`{colors.canvas}` — `#F6EDD9`):** Lantai utama landing page, navbar, checkout, dan tracking.
2. **Elevated Cream Cards (`{colors.surface-soft}` — `#FAF5EA` & `{colors.surface-card}` — `#EFE3CA`):** Lapisan lembut untuk kartu fitur, kartu katalog template, form checkout, dan kartu testimoni.
3. **Deep Mahogany & Terracotta Contrast Bands (`{colors.surface-dark}` — `#2B140E` & `{colors.primary}` — `#A3381E`):** Bingkai mockup HP di Hero, CTA akhir (*banner penutup*), dan footer.

---

## 2. Color Palette & Roles

Semua pasangan teks dan latar wajib memenuhi standar aksesibilitas **WCAG 2.1 AA** (minimal `4.5:1` untuk teks normal):

### Brand & Accent

| Token | Hex | Peran | Kontras Teruji |
| :--- | :--- | :--- | :--- |
| `{colors.primary}` | `#A3381E` | **Terracotta Rust** — CTA utama (`Lihat Tema`, `Beli`, `Buat Order`), indikator langkah aktif, border fokus, CTA band akhir | `5.74:1` di atas `#F6EDD9` (AA) |
| `{colors.primary-active}` | `#862C16` | **Deep Terracotta** — state hover/pressed tombol utama & link aktif | `7.56:1` di atas `#F6EDD9` (AAA) |
| `{colors.primary-soft}` | `#F2DFD5` | Tint lembut untuk highlight item terpilih atau background badge halus | — |
| `{colors.accent-clay}` | `#E6BFA9` | **Soft Clay** — chip dekoratif, divider halus di dark surface, border sekunder *(dilarang untuk teks kecil di atas cream)* | `10.25:1` di atas `#2B140E` (AAA) |

### Surfaces & Neutrals

| Token | Hex | Peran |
| :--- | :--- | :--- |
| `{colors.canvas}` | `#F6EDD9` | **Warm Cream** — background utama halaman publik & sidebar admin |
| `{colors.surface-soft}` | `#FAF5EA` | **Lifted Cream** — background kartu produk, form input, modal, kartu testimoni, area konten admin |
| `{colors.surface-card}` | `#EFE3CA` | **Warm Oat** — background kartu Kenapa Nikahiya, ringkasan harga checkout, stepper, pill netral |
| `{colors.surface-strong}` | `#E5D5B6` | Permukaan kontrol aktif (tab terpilih, hover baris tabel, accordion aktif) |
| `{colors.surface-dark}` | `#2B140E` | **Deep Mahogany** — footer resmi, bezel mockup HP di Hero |
| `{colors.surface-dark-elevated}` | `#3B1D15` | Tombol sekunder / kartu di atas permukaan gelap `#2B140E` |
| `{colors.hairline}` | `#DDD0B8` | Garis tepi `1px` untuk kartu, input, navbar, dan divider utama |
| `{colors.hairline-soft}` | `#EAE0CB` | Garis pemisah tipis baris tabel admin dan item FAQ accordion |

### Ink & Text

| Token | Hex | Peran | Kontras Teruji |
| :--- | :--- | :--- | :--- |
| `{colors.ink}` | `#2B140E` | **Deep Mahogany** — seluruh heading, nama theme, angka harga, dan teks utama | `14.92:1` di atas `#F6EDD9` (AAA) |
| `{colors.body}` | `#432820` | Paragraf narasi, jawaban FAQ, isi ulasan testimoni | — |
| `{colors.muted}` | `#5E463F` | Label form, teks pendukung, caption sekunder | `7.44:1` di atas `#F6EDD9` (AAA) |
| `{colors.muted-soft}` | `#735A52` | Placeholder input, metadata tanggal/step non-aktif | `5.44:1` di atas `#F6EDD9` (AA) |
| `{colors.on-primary}` | `#FFFFFF` | Teks di atas tombol & badge Terracotta `#A3381E` | `6.68:1` di atas `#A3381E` (AA+) |
| `{colors.on-dark}` | `#F6EDD9` | Teks utama di footer Deep Mahogany `#2B140E` | `14.92:1` di atas `#2B140E` (AAA) |
| `{colors.on-dark-soft}` | `#E6BFA9` | Teks sekunder/copyright/link di footer gelap | `10.25:1` di atas `#2B140E` (AAA) |

### Semantic Status (Checkout, Tracking & Dashboard Admin)

| Token | Text Hex | Surface Hex | Dipakai untuk Status |
| :--- | :--- | :--- | :--- |
| `{colors.info}` | `#3B5998` | `#E5EAF5` | `Baru`, `Dikerjakan` |
| `{colors.warning}` | `#A66314` | `#F6E9D2` | `Menunggu Pembayaran`, `Bukti Diunggah`, `Revisi`, `Menunggu Persetujuan` |
| `{colors.success}` | `#2E6F40` | `#E3EFE6` | `Lunas / Terverifikasi`, `Selesai`, `Disetujui` |
| `{colors.error}` | `#B42318` | `#F9E2E0` | `Bukti Ditolak`, `Batal`, `Ditolak`, error validasi form |

---

## 3. Brand Logo & Media Assets

Seluruh aset produksi tersimpan di repository dan tidak boleh digambar ulang atau diganti dengan teks font biasa:

- **Clearspace wajib:** minimal `25%` (`0.25×`) lebar simbol gapura di keempat sisi logo.
- **Aturan warna logo di web:**
  - Navbar / kanvas terang (`#F6EDD9` atau `#FAF5EA`): `assets/logo/horizontal/nikahiya-horizontal-terracotta-no-bg.svg`
  - Footer gelap (`#2B140E`) atau latar Terracotta (`#A3381E`): `assets/logo/horizontal/nikahiya-horizontal-cream-no-bg.svg`
  - Ikon kompak / badge mobile: `assets/logo/symbol/nikahiya-logo-{terracotta,cream,putih,hitam}-no-bg.svg`
  - Lockup vertikal (bila dipakai di hero/poster/cover): `assets/logo/stacked/nikahiya-stacked-{terracotta,cream}-no-bg.svg`
- **Favicons & PWA:** `assets/icons/` (`favicon.ico`, `favicon.svg`, `favicon-{16,32,48}.png`, `apple-touch-icon.png`, `icon-{192,512}.png`, `site.webmanifest`).
- **Open Graph:** `assets/images/og-social-card.png` (`1200×630`).
- **Pembayaran QRIS resmi:** `assets/images/qris-nikahiya.jpg` (`NIKAHIYA ID, Service`, `NMID: ID1026564194599`). Dilarang membuat/menggambar QRIS sintetis.

---

## 4. Typography Rules

Mengacu pada Brand Guidelines Nikahiya: **Switzer** dipakai sebagai suara judul & elemen antarmuka yang tegas (*Swiss precision*), dipasangkan dengan **Plus Jakarta Sans** untuk kenyamanan baca paragraf bahasa Indonesia di layar HP `360px`.

- **Display / UI Heading Stack:** `'Switzer', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif`
- **Body Stack:** `'Plus Jakarta Sans', 'Switzer', -apple-system, BlinkMacSystemFont, sans-serif`
- **Monospace / Tabular Stack:** `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace` (`font-variant-numeric: tabular-nums`) untuk kode order (`NKH-2027-0001`), nomor invoice (`INV/NKH-2027-0001`), harga (`Rp219.000`), dan countdown `1x24 jam`.

### Type Scale (Mobile-First `360px` → Desktop)

| Token | Mobile (`360px–767px`) | Desktop (`>= 1024px`) | Weight | Line Height | Tracking | Peran |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `{typography.display-xl}` | `32px` | `48px` | `700` | `1.08` | `-0.03em` | Hero H1 |
| `{typography.display-lg}` | `26px` | `36px` | `700` | `1.15` | `-0.025em` | Section H2 & CTA Akhir |
| `{typography.display-md}` | `22px` | `28px` | `600` | `1.2` | `-0.02em` | Checkout header, angka total & harga |
| `{typography.title-lg}` | `20px` | `22px` | `600` | `1.3` | `-0.015em` | Judul halaman tracking, nama paket/ringkasan |
| `{typography.title-md}` | `17px` | `18px` | `600` | `1.35` | `-0.01em` | Judul kartu Kenapa Nikahiya, nama theme di card |
| `{typography.title-sm}` | `15px` | `16px` | `600` | `1.4` | `0` | Pertanyaan FAQ, langkah Cara Order |
| `{typography.body-md}` | `15px` | `16px` | `400` | `1.6` | `0` | Paragraf utama, sub-hero, teks form |
| `{typography.body-sm}` | `14px` | `14px` | `400` | `1.55` | `0` | Deskripsi card, tabel admin, footer |
| `{typography.caption}` | `13px` | `13px` | `500` | `1.4` | `0` | Trust strip, label status, rating count |
| `{typography.caption-uppercase}` | `11px` | `11px` | `600` | `1.3` | `0.08em` | Badge Hero, label promo/disc, eyebrow section |
| `{typography.button}` | `14px` | `14px` | `600` | `1.0` | `0` | Semua tombol CTA |

---

## 5. Layout Principles & Surface Pacing

- **Base unit:** `4px`.
- **Container & Gutter:**
  - Mobile (`360px–767px`): padding horizontal `16px` (`{spacing.md}`), lebar penuh tanpa scroll horizontal.
  - Tablet (`768px–1023px`): padding horizontal `24px` (`{spacing.lg}`).
  - Desktop (`>= 1024px`): `max-width: 1200px` centered, padding horizontal `32px` (`{spacing.xl}`).
- **Section Pacing:** `{spacing.section-mobile}` (`56px`) di HP dan `{spacing.section-desktop}` (`88px`) di desktop, dengan padding dalam card minimal `20px–24px` di HP dan `24px–32px` di desktop.

### Urutan Band Landing Page (Sesuai `prd.md` Section 6.1 & `copy.md`)

1. **Top Navigation (`top-nav`):** `64px`, `canvas` (`#F6EDD9`) dengan `1px` bottom hairline.
2. **Hero (`hero-band`):** Grid `6/6` di desktop, stack vertikal di `360px` (copy + CTA + trust strip di atas, 1 mockup HP `390×844` di bawah).
3. **Penjelasan Singkat:** Band editor sempit (`max-width: 720px`) di atas `canvas` dengan kontras tipografi yang lega.
4. **Kenapa Nikahiya:** Grid 4 poin (`2×2` di tablet/desktop, `1` kolom di `360px`) memakai `feature-card` (`#EFE3CA`) dengan nomor urut `01–04` monospace.
5. **Produk / Katalog:** Grid card standar (`3` kolom desktop, `2` kolom tablet, `1` kolom `360px`), tampil maksimal `9` produk awal; tombol `Show More` hanya muncul jika produk `> 9`.
6. **Cara Order:** 4 langkah bernomor terhubung garis tipis hairline + catatan Konsultasi WA di bawahnya.
7. **Testimoni (`Kata Mereka`):** Grid card horizontal/3 kolom; **tidak dirender sama sekali (hidden)** bila jumlah testimoni `Disetujui` = `0`.
8. **FAQ:** Accordion 5 pertanyaan (`max-width: 780px`), divider `1px` `{colors.hairline-soft}`.
9. **CTA Akhir (`cta-band-terracotta`):** Blok `#A3381E` rounded `12px` dengan teks `#FFFFFF` dan tombol kontras tinggi.
10. **Footer (`footer`):** Blok penuh `#2B140E` dengan logo cream, navigasi ringkas, 5 kanal kontak resmi, catatan QRIS, dan copyright.

---

## 6. Elevation & Depth

Mengikuti prinsip *color-block first, shadow rare* dari sistem `claude`:

| Level | Treatment | Penggunaan |
| :--- | :--- | :--- |
| Flat | Tanpa shadow, tanpa border | Background halaman, band section editorial |
| Hairline (`1px`) | `border: 1px solid {colors.hairline}` | Navbar bottom, input form, FAQ accordion, kartu produk & admin |
| Tinted Surface | `{colors.surface-card}` (`#EFE3CA`) | Kartu Kenapa Nikahiya, ringkasan checkout, stepper |
| Soft Ambient Shadow | `0 12px 32px -12px rgba(43, 20, 14, 0.14)` | Khusus frame mockup HP Hero & hover ringan pada `product-card` |
| Focus Ring | `0 0 0 3px rgba(163, 56, 30, 0.16)` | State fokus keyboard & input aktif (aksesibilitas wajib) |

---

## 7. Component Stylings (Nikahiya-Specific)

### A. Navbar (`top-nav`)
- Kiri: logo `nikahiya-horizontal-terracotta-no-bg.svg` (klik kembali ke Beranda).
- Tengah: `Beranda`, `Produk`, `Cara Order`, `FAQ`.
- Kanan: `Kontak` (scroll halus ke `#footer`). Tidak ada tombol CTA ekstra di navbar.
- Di layar `< 768px` (termasuk `360px`): tampil logo + tombol menu hamburger `44×44px` yang membuka drawer/menu penuh berlatar `#F6EDD9`.

### B. Hero & Phone Mockup (`390×844`)
- Badge atas: `badge-pill` (`#EFE3CA`) atau outline halus untuk `"Dibuat Khusus Untuk Kamu"`.
- 2 tombol CTA:
  - Primer (`button-primary`, `#A3381E`): `Lihat Tema` → scroll ke `#produk`
  - Sekunder (`button-secondary`, `#FAF5EA` + hairline): `Konsultasi WA`
- Trust strip di bawah CTA: satu baris chip/teks ringan `caption` (`#5E463F`) berisi 5 fakta layanan dengan pemisah dot (`·`). **Dilarang menampilkan angka pencapaian palsu.**
- Mockup HP: **hanya 1 layar** berasio patokan `390:844` di dalam `phone-mockup-frame` (`#2B140E`, radius `28px`), menampilkan cover theme pertama **Azure Modern** yang terbuka dengan nama tamu di sampul.

### C. Kartu Produk Katalog (`product-card`)
Urutan elemen dari atas ke bawah wajib persis mengikuti [prd.md](prd.md) Section 5.2:
1. **Cover:** Thumbnail rasio `16:10` atau `4:3`, `border-radius: 8px`, `overflow: hidden`.
2. **Badge** *(kondisional)*: Hanya dirender jika field `badge` pada data produk di dashboard tidak kosong.
3. **Disc** *(kondisional)*: Hanya dirender jika ada campaign aktif; bila tidak aktif, tidak ada harga coret dan tidak ada label diskon.
4. **Rating** *(kondisional)*: Bintang `#A3381E` + rata-rata (dibulatkan ke `0.5`) + jumlah ulasan; hanya muncul jika sudah ada minimal 1 testimoni `Disetujui` untuk theme tersebut.
5. **Nama theme:** `{typography.title-md}` (`#2B140E`), misal `Azure Modern`.
6. **Harga:** `{typography.display-md}` atau `20px` bold `tabular-nums` (`Rp219.000`).
7. **CTA:** Dua tombol sejajar (`grid-template-columns: 1fr 1fr`, gap `8px`, tinggi min `44px`):
   - `Preview` (`button-secondary`) → buka link demo live di tab baru (`target="_blank" rel="noopener noreferrer"`).
   - `Beli` (`button-primary`) → langsung ke Checkout Langkah 1 dengan theme terpilih.
   - **Tidak ada halaman detail produk dan tidak ada klik kartu menuju halaman tengah.**

### D. Checkout 3 Langkah, Pembayaran QRIS & Tracking
- **Stepper (`1 Data` · `2 Bayar` · `3 Selesai`):** Tampil konsisten di atas seluruh halaman transaksi. Step aktif memakai indikator `#A3381E`; step selesai memakai ikon centang `#2E6F40`.
- **Langkah 1 (`Data`):** Layout 2 kolom di desktop (Form kiri `7 col`, Ringkasan Harga kanan `5 col`), 1 kolom di `360px` (Form dulu, lalu Ringkasan + tombol `Buat Order`). Kolom `Theme` tampil read-only sebagai ringkasan pilihan. Kolom `Kode Promo` + tombol `Pakai Kode` memvalidasi campaign aktif sebelum menampilkan baris `Potongan Promo`.
- **Langkah 2 (`Bayar`):** Kartu fokus `qris-payment-card` di tengah (`max-width: 520px`) menampilkan:
  - Header `Pembayaran` & total nominal `tabular-nums` mencolok
  - Badge batas waktu `1x24 jam` (`{colors.warning}` / `#F6E9D2`)
  - Gambar QRIS asli `assets/images/qris-nikahiya.jpg` dalam frame putih bersih dengan border `#DDD0B8` agar mudah di-scan kamera HP lain
  - Catatan refund ringkas & input upload bukti bayar (`min-height: 44px`, preview file sebelum klik `Kirim Bukti Bayar`)
- **Langkah 3 (`Selesai`) & Halaman Tracking (`/order/[kode]`):** Menampilkan kartu ringkas kode order (`NKH-YYYY-XXXX`), nomor invoice (`INV/NKH-YYYY-XXXX`), status order & status pembayaran sebagai dua `status-pill` terpisah, tombol `Unduh Invoice` (PDF) dan `Konsultasi WA`. Form testimoni (`Kasih rating buat undanganmu`, maks. `300` karakter, tanpa upload foto profil) hanya dirender bila status order = `Selesai`.

### E. Dashboard Admin (`/admin`, 11 Menu)
- Mengadopsi kerapian tata letak fungsional ala `cal`/`claude`: sidebar kiri `240px` berlatar `#F6EDD9` dengan 11 menu berurutan (`Ringkasan`, `Order`, `Pembayaran`, `Produk`, `Promo / Campaign`, `Pelanggan`, `Invoice`, `Keuangan`, `Testimoni`, `Konten & Harga`, `Pengaturan`) + area kerja `#FAF5EA`.
- Di layar mobile `< 1024px`: sidebar berubah menjadi drawer tombol menu, dan tabel data (`Order`, `Pembayaran`, `Invoice`, `Pelanggan`) otomatis bertransformasi menjadi tumpukan kartu ringkas (*stacked cards*) agar tetap terbaca nyaman pada lebar `360px`.
- Semua perubahan status menggunakan `status-pill` semantik yang konsisten dengan teks di [copy.md](copy.md).

---

## 8. Do's and Don'ts

### Do
- Gunakan palet **Warm Cream (`#F6EDD9`) + Terracotta Rust (`#A3381E`) + Deep Mahogany (`#2B140E`)** secara konsisten di seluruh halaman publik, checkout, dan admin.
- Jaga ritme *surface alternation* antar section (`canvas` → `surface-card` → `canvas` → `cta-band-terracotta` → `surface-dark` footer).
- Pastikan semua elemen interaktif punya tinggi minimum `44px` dan fokus ring terlihat jelas untuk keyboard.
- Gunakan `tabular-nums` untuk seluruh harga, kode order, nomor invoice, statistik ringkasan, dan countdown bayar.

### Don't
- **Jangan** pakai putih polos `#FFFFFF` atau abu-abu dingin `#F8FAFC` / biru default Tailwind sebagai kanvas utama.
- **Jangan** buat halaman detail produk atau langkah tambahan antara card produk dan checkout.
- **Jangan** tampilkan section Testimoni, angka rating card, badge diskon, atau banner promo bila datanya kosong / tidak aktif di database.
- **Jangan** tampilkan angka achievement karangan ("100+ pasangan", dsb.) atau seed testimoni dummy.
- **Jangan** tambahkan metode transfer bank, payment gateway, atau opsi DP/cicilan di UI checkout.
- **Jangan** mengorbankan tampilan `360px` demi efek dekoratif desktop; tidak boleh ada horizontal overflow.

---

## 9. Responsive Behavior (`360px` Mobile-First)

| Breakpoint | Lebar | Perilaku Layout |
| :--- | :--- | :--- |
| **Mobile (Base)** | `360px – 767px` | Single column, padding `16px`, hamburger nav, hero mockup stack di bawah CTA, grid katalog `1` kolom, form checkout full-width, tabel admin jadi card list |
| **Tablet** | `768px – 1023px` | Padding `24px`, Kenapa Nikahiya `2` kolom, katalog `2` kolom |
| **Desktop** | `>= 1024px` | Container `max-width: 1200px`, top-nav horizontal penuh, hero `6/6`, katalog `3` kolom, checkout `7/5`, sidebar admin `240px` tetap terlihat |

### Touch Target Checklist
- Semua tombol (`Lihat Tema`, `Konsultasi WA`, `Preview`, `Beli`, `Buat Order`, `Kirim Bukti Bayar`, `Unduh Invoice`): `min-height: 44px`.
- Semua input form checkout & admin: `min-height: 44px` dengan `font-size >= 16px` pada input teks di mobile agar browser iOS/Android tidak auto-zoom saat mengetik.
- Header accordion FAQ: full-width tappable row dengan padding vertikal `16px`.

---

## 10. Agent Implementation Guide

1. Gunakan variabel CSS / token dari frontmatter YAML dokumen ini (`--bg-canvas: #F6EDD9`, `--brand-primary: #A3381E`, dll.) agar tidak ada warna hardcode yang menyimpang.
2. Saat membangun aplikasi **Next.js + TypeScript**, load **Plus Jakarta Sans** melalui `next/font/google` dan **Switzer** melalui Fontshare / self-hosted font di `public/fonts/` agar konsisten offline/online tanpa fallback mendadak ke Arial.
3. Seluruh copy, label tombol, status order/pembayaran, dan pesan error wajib diambil persis dari [copy.md](copy.md).
4. Uji visual wajib dilakukan pada viewport **`360×800`** terlebih dahulu sebelum viewport desktop **`1280×800`** untuk landing page, katalog, checkout Langkah 1–3, halaman tracking, dan dashboard `/admin`.
