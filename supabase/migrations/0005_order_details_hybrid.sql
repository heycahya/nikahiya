ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS nama_panggilan_wanita text,
  ADD COLUMN IF NOT EXISTS nama_panggilan_pria text,
  ADD COLUMN IF NOT EXISTS jam_acara text,
  ADD COLUMN IF NOT EXISTS nama_lokasi text,
  ADD COLUMN IF NOT EXISTS kota_acara text,
  ADD COLUMN IF NOT EXISTS detail_mempelai_acara jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS amplop_digital_tamu jsonb;
