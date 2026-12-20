---
name: Nikahiya.id Design System
version: "2.0"
adoptedFrom: "Crisp Modern Editorial × Swiss Digital Precision (Nikahiya Brand Guidelines v2)"
description: >-
  Crisp Modern Light design system for Nikahiya.id — pure white surfaces,
  warm neutral separation, distinct navbar contrast, Terracotta strategic
  accents (#A3381E), Poppins + Plus Jakarta Sans + JetBrains Mono typography,
  Google Material Symbols (Material 3), and fluid Motion choreography.

colors:
  primary: "#A3381E"
  primary-active: "#862C16"
  primary-soft: "#FDF1EC"
  primary-disabled: "#DECBB8"
  accent-clay: "#E6BFA9"
  ink: "#18181B"
  body: "#3F3F46"
  muted: "#63636B"
  muted-soft: "#71717A"
  hairline: "#E5E0D8"
  hairline-soft: "#EFECE6"
  canvas: "#FFFFFF"
  surface-soft: "#F8F7F4"
  surface-card: "#F3F0EA"
  surface-strong: "#EAE5DC"
  surface-dark: "#181615"
  surface-dark-elevated: "#262220"
  on-primary: "#FFFFFF"
  on-dark: "#FAFAF9"
  on-dark-soft: "#D6CEC8"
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
    fontFamily: "'Poppins', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "48px (mobile 360px: 32px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  display-lg:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "34px (mobile 360px: 26px)"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.02em"
  display-md:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "26px (mobile 360px: 22px)"
    fontWeight: 600
    lineHeight: 1.22
    letterSpacing: "-0.015em"
  title-lg:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  title-md:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  title-sm:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0"
  body-md:
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0"
  body-sm:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0"
  caption:
    fontFamily: "'Plus Jakarta Sans', sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"
  caption-uppercase:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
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
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.0
    letterSpacing: "0"
  nav-link:
    fontFamily: "'Poppins', 'Plus Jakarta Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0"

icons:
  system: "Google Material Symbols Rounded (Material 3)"
  settings: "opsz=24, wght=400, FILL=0, GRAD=0"
  sizes:
    sm: "18px"
    md: "20px"
    lg: "24px"

rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  lg: "16px"
  xl: "24px"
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
  section-desktop: "96px"

elevation:
  shadow-xs: "0 1px 2px rgba(24, 24, 27, 0.04)"
  shadow-sm: "0 4px 14px -4px rgba(24, 24, 27, 0.07), 0 1px 3px rgba(24, 24, 27, 0.04)"
  shadow-md: "0 12px 28px -8px rgba(24, 24, 27, 0.10), 0 4px 10px -4px rgba(24, 24, 27, 0.04)"
  shadow-lg: "0 20px 44px -12px rgba(24, 24, 27, 0.14), 0 8px 18px -6px rgba(24, 24, 27, 0.06)"

motion:
  engine: "motion/react (Framer Motion v12) with MotionConfig reducedMotion='user'"
  ease-editorial: "[0.22, 1, 0.36, 1]"
  duration-fast: "0.2s"
  duration-base: "0.45s"
  duration-slow: "0.6s"
  stagger-step: "0.08s"
---

# Design System v2.0 — Nikahiya.id

Dokumen ini mendefinisikan **token warna, tipografi, ikonografi, elevasi, dan motion** resmi **Nikahiya.id** (`v2.0`). Untuk anatomi UI riil, tata letak per komponen, dan komposisi per section landing page, baca berdampingan dengan [ui-guideline.md](ui-guideline.md).

---

## 1. Visual Theme & Surface Strategy (Crisp Modern Light)

Berbeda dari versi v1.0 yang kaku membanjiri seluruh halaman dengan kanvas krem datar, **v2.0 memisahkan kanvas netral modern dari aksen brand**:

1. **Pure White Canvas (`#FFFFFF`):** Navbar, *Kenapa Nikahiya*, *Cara Order*, *CTA Akhir* wrapper, serta permukaan kartu terangkat.
2. **Warm Soft Stone (`#F8F7F4`):** Latar **Hero**, **Produk / Katalog**, **Testimoni**, dan **FAQ** sehingga Navbar (`#FFFFFF`) selalu kontras dengan Hero dan antar-section punya pemisahan visual yang bersih tanpa terlihat monoton.
3. **Soft Sand (`#F3F0EA`):** Permukaan pendukung halus (*secondary pill*, *icon tile*, *info block*) untuk memberi lapisan kedalaman tambahan.
4. **Terracotta Accent (`#A3381E` & `#FDF1EC`):** Dipakai **strategis** sebagai aksen fokus (CTA utama, ikon highlight, badge status aktif, banner penutup), bukan membanjiri seluruh layar.
5. **Deep Charcoal Espresso Footer (`#181615`):** Penutup gelap modern yang netral, tajam, dan elegan.

---

## 2. Color Palette & WCAG Contrast Verification

Semua pasangan warna teks terverifikasi memenuhi standar **WCAG 2.1 AA/AAA** (`>= 4.5:1` teks normal):

### Brand & Strategic Accent

| Token | Hex | Peran | Kontras Teruji |
| :--- | :--- | :--- | :--- |
| `{colors.primary}` | `#A3381E` | **Terracotta** — CTA utama, ikon highlight, badge aktif, focus ring, CTA akhir | `6.68:1` di atas `#FFFFFF` (AA+), `6.24:1` di atas `#F8F7F4` |
| `{colors.primary-active}` | `#862C16` | **Deep Terracotta** — state hover/pressed tombol utama & gradien dalam | `8.80:1` di atas `#FFFFFF` (AAA) |
| `{colors.primary-soft}` | `#FDF1EC` | Latar container ikon Material 3 & highlight lembut (`#A3381E` di atasnya `6.04:1`) | `6.04:1` (`#A3381E` di atas `#FDF1EC`) |
| `{colors.accent-clay}` | `#E6BFA9` | Border hover halus & aksen tipis pada permukaan Terracotta/gelap | — |

### Surfaces, Neutrals & Text

| Token | Hex | Peran | Kontras Teruji |
| :--- | :--- | :--- | :--- |
| `{colors.canvas}` | `#FFFFFF` | Navbar, section putih, permukaan kartu produk/keunggulan/FAQ | — |
| `{colors.surface-soft}` | `#F8F7F4` | Latar Hero, section Katalog, Testimoni, FAQ (jelas beda dari Navbar `#FFFFFF`) | — |
| `{colors.surface-card}` | `#F3F0EA` | Surface kartu langkah / strip pendukung / badge netral | — |
| `{colors.surface-strong}` | `#EAE5DC` | State hover/aktif netral | — |
| `{colors.hairline}` | `#E5E0D8` | Border tipis `1px` untuk kartu, navbar bottom, input form, divider utama | — |
| `{colors.hairline-soft}` | `#EFECE6` | Border pemisah internal card dan baris FAQ | — |
| `{colors.ink}` | `#18181B` | Heading H1–H3, judul kartu, nama produk, harga | `17.72:1` di `#FFFFFF`, `16.54:1` di `#F8F7F4` |
| `{colors.body}` | `#3F3F46` | Paragraf isi, deskripsi kartu, jawaban FAQ | `10.44:1` di `#FFFFFF`, `9.75:1` di `#F8F7F4` |
| `{colors.muted}` | `#63636B` | Caption sekunder, label metadata, trust strip | `5.95:1` di `#FFFFFF`, `5.56:1` di `#F8F7F4` |
| `{colors.muted-soft}` | `#71717A` | Harga coret, placeholder input, teks tersier di latar putih | `4.83:1` di `#FFFFFF` |
| `{colors.surface-dark}` | `#181615` | Background Footer resmi | — |
| `{colors.surface-dark-elevated}` | `#262220` | Pill & border sekunder pada Footer gelap | — |
| `{colors.on-dark}` | `#FAFAF9` | Teks utama Footer | `17.27:1` di `#181615` |
| `{colors.on-dark-soft}` | `#D6CEC8` | Teks sekunder, label kontak & copyright di Footer | `11.61:1` di `#181615` |

### Semantic Status (Checkout, Tracking & Admin)

| Token | Text Hex | Surface Hex | Dipakai untuk Status |
| :--- | :--- | :--- | :--- |
| `{colors.info}` | `#3B5998` | `#E5EAF5` | `Baru`, `Dikerjakan` |
| `{colors.warning}` | `#A66314` | `#F6E9D2` | `Menunggu Pembayaran`, `Bukti Diunggah`, `Revisi`, `Menunggu Persetujuan` |
| `{colors.success}` | `#2E6F40` | `#E3EFE6` | `Lunas / Terverifikasi`, `Selesai`, `Disetujui` |
| `{colors.error}` | `#B42318` | `#F9E2E0` | `Bukti Ditolak`, `Batal`, `Ditolak`, error validasi |

---

## 3. Typography (Modern Google Fonts Sans-Serif)

- **Display / Headings / Buttons / Navbar:** `'Poppins', 'Plus Jakarta Sans', sans-serif` (weights `500`, `600`, `700`) via `next/font/google`
- **Body / Prose / Forms:** `'Plus Jakarta Sans', sans-serif` (weights `400`, `500`, `600`, `700`) via `next/font/google`
- **Tabular Numbers / Harga / Kode Order / Invoice:** `'JetBrains Mono', monospace` (`font-variant-numeric: tabular-nums`)

### Type Scale (`360px` Mobile-First → Desktop)

| Role | Mobile (`360px+`) | Desktop (`>= 1024px`) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-xl` (Hero H1) | `32px` | `48px` | `700` | `1.1` | `-0.025em` |
| `display-lg` (Section H2 & CTA Akhir) | `26px` | `34px` | `700` | `1.18` | `-0.02em` |
| `display-md` (Harga & Subhead Besar) | `22px` | `26px` | `600` | `1.22` | `-0.015em` |
| `title-lg` (Judul Tracking/Card Besar) | `20px` | `22px` | `600` | `1.3` | `-0.01em` |
| `title-md` (Nama Theme, Judul Card) | `17px` | `18px` | `600` | `1.35` | `-0.01em` |
| `title-sm` (Step Cara Order, Tanya FAQ) | `15px` | `16px` | `600` | `1.4` | `0` |
| `body-md` | `15px` | `16px` | `400` | `1.65` | `0` |
| `body-sm` | `14px` | `14px` | `400` | `1.55` | `0` |
| `caption` | `13px` | `13px` | `500` | `1.4` | `0` |

---

## 4. Iconography (Google Material Symbols — Material 3)

- Menggunakan **Google Material Symbols Rounded** (`opsz=24, wght=400, FILL=0, GRAD=0`) sebagai standar ikon utama UI agar setiap komponen punya titik fokus visual yang jelas dan konsisten.
- Semua ikon dekoratif pendamping teks wajib memakai `aria-hidden="true"` dan disejajarkan secara optik dengan komponen fleksibel (`inline-flex items-center justify-center leading-none`).
- Untuk ikon platform media sosial/chat brand spesifik di Footer (*WhatsApp, Instagram, Facebook, Threads*), gunakan vektor SVG monokrom presisi `18×18px` bersama ikon Material `mail` untuk Gmail.

---

## 5. Brand Assets, Real Media & QRIS

- **Logo resmi tetap wajib dipakai:**
  - Di Navbar/canvas terang: `assets/logo/horizontal/nikahiya-horizontal-terracotta-no-bg.svg`
  - Di Footer gelap / latar Terracotta: `assets/logo/horizontal/nikahiya-horizontal-cream-no-bg.svg`
- **Aset visual produk asli (bukan mockup HTML/CSS karangan):**
  - Mockup HP Hero: `public/assets/images/hero-mockup-azure-modern.webp` (dibuat dari screenshot asli demo `01-azure-modern`).
  - Cover katalog Azure Modern: `public/assets/images/cover-azure-modern.webp` (dibuat dari komposisi screenshot asli demo `01-azure-modern`).
- **QRIS Resmi:** `public/assets/images/qris-nikahiya.jpg` bersifat **mutlak dan tidak pernah diganti atau dimodifikasi**.

---

## 6. Elevation & Motion Foundation

- **Elevation:** Gunakan 4 tingkat shadow ringan (`shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`) bersama border `1px` (`#E5E0D8`) untuk memisahkan kartu dari latar secara elegan — bukan datar mati ataupun bayangan terlalu tebal.
- **Motion System (`motion/react`):**
  - Bungkus aplikasi di `<MotionConfig reducedMotion="user">`.
  - Section entry: `opacity: 0 → 1`, `translateY: 20px → 0`, durasi `0.45s–0.55s`, easing `[0.22, 1, 0.36, 1]`, `viewport={{ once: true, amount: 0.12 }}`.
  - Card & step stagger: interval `0.08s`.
  - Accordion FAQ: transisi smooth `height` (`0 ↔ auto`) + `opacity`.
  - Hover micro-interaction: `translateY(-4px)` + eskalasi shadow halus + spring tap `scale(0.985)` pada tombol.
