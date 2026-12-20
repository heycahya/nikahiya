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
  '/assets/images/og-social-card.png',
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
        "jawaban": "2x24 jam setelah data lengkap diterima dan pembayaran lunas terverifikasi."
      },
      {
        "pertanyaan": "Bayarnya gimana?",
        "jawaban": "Lunas 100% di awal via QRIS, pas checkout di web. Tidak ada DP, tidak ada cicilan, tidak pakai transfer bank untuk launch ini. Setelah order dibuat, selesaikan pembayaran dalam 1x24 jam, lewat dari itu order otomatis batal. Setelah bayar, upload bukti bayarnya di halaman pembayaran. Status bayar berubah jadi Lunas / Terverifikasi setelah admin cek buktinya."
      },
      {
        "pertanyaan": "Bisa revisi berapa kali?",
        "jawaban": "Maksimal 2x per order."
      },
      {
        "pertanyaan": "Data apa saja yang perlu disiapkan?",
        "jawaban": "Buat checkout, isi form-nya: nama pemesan, nomor WhatsApp, email, nama mempelai wanita, nama mempelai pria, dan tanggal acara. Kode promo diisi kalau ada, catatan boleh diisi kalau ada permintaan khusus. Data lengkap buat pengerjaan dikumpulkan setelah pembayaran terverifikasi."
      },
      {
        "pertanyaan": "Harganya berapa, sudah termasuk apa saja?",
        "jawaban": "Rp219.000, satu harga untuk satu undangan. Sudah termasuk nama tamu personal di cover, RSVP real-time, revisi maksimal 2x, dan link undangan aktif 1 tahun sejak tanggal acara. Bayar lunas via QRIS pas checkout, pengerjaan selesai 2x24 jam setelah data lengkap. Saat ini tidak ada promo yang aktif; kalau nanti ada campaign, info promo dan kode promonya tampil di card produk dan di checkout."
      }
    ]'::jsonb
  ),
  (
    'teks_landing',
    '{
      "heroBadge": "Dibuat Khusus Untuk Kamu",
      "heroTitle": "Bantu Sambut Tamu Sebelum Datang",
      "heroSubtitle": "Kami buatkan undangan digital premium dengan nama tamu personal dan RSVP real-time, siap 2x24 jam setelah data lengkap, maks. 2 revisi.",
      "trustStrip": "2x24 jam setelah data lengkap · Maks. 2 revisi · Nama tamu personal · RSVP real-time · Bayar via QRIS",
      "introText": "Undangan itu salam pertama ke tamu. Sebelum hari H, sebelum mereka datang, yang mereka buka duluan adalah link dari kalian. Di Nikahiya, tamu yang buka link itu disambut pakai namanya sendiri. Tanggal, lokasi, RSVP, galeri, dan musik sudah ada di dalam satu link yang sama.",
      "ctaEndTitle": "Siap Disambut Sebelum Datang?",
      "ctaEndSubtitle": "Pilih temamu, bayar lunas via QRIS, link jadi 2x24 jam."
    }'::jsonb
  )
ON CONFLICT (kunci) DO UPDATE SET
  nilai = EXCLUDED.nilai;
