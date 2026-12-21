INSERT INTO public.templates (
  nama,
  slug,
  kategori,
  deskripsi,
  gambar_preview,
  link_demo,
  fitur,
  badge,
  status_aktif,
  urutan_tampil
)
VALUES (
  'Azure Modern',
  '01-azure-modern',
  'Undangan Digital Web',
  'Undangan pernikahan digital modern editorial dengan nama tamu personal di cover, RSVP real-time, galeri, musik, peta lokasi, countdown, dan love story.',
  '/assets/images/cover-azure-modern.webp',
  'https://nikahiya-template-1.pages.dev',
  '["Nama tamu personal", "RSVP real-time", "Galeri foto", "Musik latar", "Peta lokasi", "Countdown", "Love story"]'::jsonb,
  NULL,
  true,
  1
)
ON CONFLICT (slug) DO UPDATE SET
  nama = EXCLUDED.nama,
  kategori = EXCLUDED.kategori,
  deskripsi = EXCLUDED.deskripsi,
  gambar_preview = EXCLUDED.gambar_preview,
  link_demo = EXCLUDED.link_demo,
  fitur = EXCLUDED.fitur;

INSERT INTO public.site_settings (kunci, nilai)
VALUES
  ('harga_normal', '219000'::jsonb),
  ('campaign_aktif_id', 'null'::jsonb),
  ('nomor_whatsapp_order', '"6287723143269"'::jsonb),
  ('qris_image_url', '"/assets/images/qris-nikahiya.jpg"'::jsonb),
  (
    'petunjuk_pembayaran',
    '"Scan QRIS di bawah ini, bayar sesuai Total Bayar, lalu upload bukti bayarnya."'::jsonb
  ),
  (
    'kontak_footer',
    '{
      "whatsapp": "0877-2314-3269",
      "gmail": "nikahiya.id@gmail.com",
      "instagram": "@nikahiya.id",
      "facebook": {
        "label": "Nikahiya ID",
        "url": "https://www.facebook.com/profile.php?id=61597788742213"
      },
      "threads": "@nikahiya.id"
    }'::jsonb
  ),
  (
    'teks_faq',
    '[
      {
        "pertanyaan": "Berapa lama undangannya jadi?",
        "jawaban": "2x24 jam setelah data lengkap kami terima dan pembayaranmu lunas terverifikasi."
      },
      {
        "pertanyaan": "Bayarnya gimana?",
        "jawaban": "Lunas 100% di awal lewat QRIS saat checkout di web. Tidak ada DP, cicilan, atau transfer bank. Selesaikan bayar dalam 1x24 jam agar order tidak batal otomatis, lalu unggah bukti bayar di halaman pembayaran untuk verifikasi admin."
      },
      {
        "pertanyaan": "Bisa revisi berapa kali?",
        "jawaban": "Maksimal 2x per order."
      },
      {
        "pertanyaan": "Data apa saja yang perlu disiapkan?",
        "jawaban": "Saat checkout cukup isi nama pemesan, WhatsApp, email, nama kedua mempelai, dan tanggal acara (plus kode promo atau catatan bila ada). Data lengkap untuk pengerjaan seperti foto, lokasi, dan detail acara kami kumpulkan setelah pembayaran terverifikasi."
      },
      {
        "pertanyaan": "Harganya berapa dan sudah termasuk apa saja?",
        "jawaban": "Rp219.000, satu harga untuk semua tema. Sudah termasuk nama tamu personal di sampul, RSVP real-time, revisi maksimal 2x, dan masa aktif link 1 tahun sejak tanggal acara. Pengerjaan selesai 2x24 jam setelah data lengkap. Jika ada campaign promo aktif, potongannya otomatis terlihat di kartu tema dan halaman checkout."
      }
    ]'::jsonb
  ),
  (
    'teks_landing',
    '{
      "heroBadge": "Dibuat khusus per pasangan",
      "heroTitle": "Undangan digital yang menyapa setiap tamu.",
      "heroSubtitle": "Satu link rapi dengan nama tamu di sampul dan RSVP langsung. Jadi 2x24 jam setelah data lengkap, termasuk 2x revisi.",
      "trustStrip": "Jadi 2x24 jam · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar QRIS",
      "introText": "",
      "ctaEndTitle": "Siap menyambut tamumu?",
      "ctaEndSubtitle": "Pilih tema, bayar lunas via QRIS, undangan siap dalam 2x24 jam."
    }'::jsonb
  )
ON CONFLICT (kunci) DO UPDATE SET
  nilai = EXCLUDED.nilai;
