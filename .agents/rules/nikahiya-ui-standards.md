---
trigger: glob
globs: "src/**/*.tsx,src/**/*.css,.agents/docs/design.md,.agents/docs/ui-guideline.md,.agents/docs/copy.md"
description: Standar kualitas UI riil, sistem ikon Material 3, aset produk asli, copy manusiawi, dan animasi transisi untuk Nikahiya.id.
---

# Nikahiya.id UI & Motion Standards

1. **Blueprint UI Riil Wajib:** Selalu baca `.agents/docs/design.md` (token & identitas) **bersama** `.agents/docs/ui-guideline.md` (anatomi komponen, spacing, elevasi, ikon, dan animasi) sebelum mengubah UI.
2. **Kontras Permukaan & Palet Tidak Kaku:**
   - Warna permukaan **Navbar wajib berbeda/kontras** dari body Hero (disertai elevasi halus saat scroll).
   - Jangan memaksakan warna brand membanjiri seluruh background halaman sampai terlihat monoton. Gunakan kanvas netral modern yang bersih, dan pakai warna brand (`Terracotta`) secara strategis sebagai aksen aktif.
3. **Tipografi & Ikon Material 3:**
   - Gunakan pasangan **Google Fonts sans-serif modern** yang ditetapkan di `design.md` (`Poppins` + `Plus Jakarta Sans` + `JetBrains Mono`).
   - Gunakan **Google Material Symbols (Material 3)** secara konsisten pada kartu fitur, langkah order, trust strip, CTA, FAQ, dan kontak footer agar komponen tidak terlihat sepi/teks polos.
4. **Aset Visual Asli (Bukan Mockup Kode / OG Polos):**
   - Hero mockup HP dan cover produk katalog wajib memakai **aset gambar asli** hasil olahan screenshot riil template di `public/assets/images/`. Dilarang mengganti showcase produk utama dengan kotak CSS/HTML karangan atau banner OG polos.
5. **Komposisi & Kualitas Layout:**
   - Hero harus menyatu sebagai 1 komposisi utuh (bukan 2 blok terpisah yang terasa lepas).
   - Section keunggulan (*Kenapa Nikahiya*) memakai layout per-card yang rapi dan bernyawa.
   - Kartu produk dan alur *Cara Order* wajib memprioritaskan daya tarik visual dan kemudahan pindai (*scanability*) pada mobile `360px` hingga desktop `1280px`.
6. **Animasi & Transisi Wajib Hidup namun Halus:**
   - Setiap section publik wajib memakai transisi masuk *section-by-section* yang halus, stagger ringan pada daftar/kartu, accordion expand/collapse mulus (hindari toggle `hidden` kasar), dan hover/active micro-interaction yang responsif — selalu hormati `prefers-reduced-motion: reduce`.
7. **Copy Manusiawi & Standar Footer:**
   - Hindari kalimat kaku bergaya template AI; jaga nada ringkas, hangat, dan alami tanpa mengubah fakta bisnis inti.
   - Footer wajib memuat ikon pada setiap kanal kontak, format copyright standar, baris kredit personal, dan kredit pembuat menuju Instagram `@heycahya`.
