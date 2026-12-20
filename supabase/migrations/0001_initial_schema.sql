CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  dibuat_pada timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL CHECK (char_length(trim(nama)) > 0),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  kategori text NOT NULL DEFAULT 'Undangan Digital Web',
  deskripsi text NOT NULL DEFAULT '',
  gambar_preview text NOT NULL,
  link_demo text NOT NULL,
  fitur jsonb NOT NULL DEFAULT '[]'::jsonb,
  badge text,
  status_aktif boolean NOT NULL DEFAULT true,
  urutan_tampil integer NOT NULL DEFAULT 0,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL CHECK (char_length(trim(nama)) > 0),
  nomor_whatsapp text NOT NULL CHECK (char_length(trim(nomor_whatsapp)) >= 8),
  nomor_whatsapp_normalized text NOT NULL UNIQUE CHECK (nomor_whatsapp_normalized ~ '^[0-9]{10,15}$'),
  email text NOT NULL CHECK (char_length(trim(email)) > 0),
  sumber_order text NOT NULL DEFAULT 'web' CHECK (sumber_order IN ('web', 'manual_whatsapp')),
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customers_email_lower_idx
  ON public.customers (lower(email));

CREATE TABLE IF NOT EXISTS public.promo_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_campaign text NOT NULL CHECK (char_length(trim(nama_campaign)) > 0),
  kode text,
  deskripsi text NOT NULL DEFAULT '',
  jenis_potongan text NOT NULL CHECK (jenis_potongan IN ('nominal', 'persen')),
  nilai_potongan integer NOT NULL CHECK (
    nilai_potongan > 0 AND (jenis_potongan <> 'persen' OR nilai_potongan <= 100)
  ),
  kuota integer CHECK (kuota IS NULL OR kuota > 0),
  kuota_terpakai integer NOT NULL DEFAULT 0 CHECK (
    kuota_terpakai >= 0 AND (kuota IS NULL OR kuota_terpakai <= kuota)
  ),
  berlaku_dari timestamptz NOT NULL,
  berlaku_sampai timestamptz NOT NULL CHECK (berlaku_sampai >= berlaku_dari),
  status_aktif boolean NOT NULL DEFAULT false,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS promo_codes_kode_upper_uidx
  ON public.promo_codes (upper(trim(kode)))
  WHERE kode IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.order_sequences (
  tahun integer PRIMARY KEY,
  last_seq integer NOT NULL DEFAULT 0 CHECK (last_seq >= 0)
);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_order text NOT NULL UNIQUE CHECK (kode_order ~ '^NKH-[0-9]{4}-[0-9]{4,}$'),
  tracking_token text NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text, '-', ''),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  template_id uuid NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT,
  nama_mempelai_wanita text NOT NULL CHECK (char_length(trim(nama_mempelai_wanita)) > 0),
  nama_mempelai_pria text NOT NULL CHECK (char_length(trim(nama_mempelai_pria)) > 0),
  tanggal_acara date NOT NULL,
  harga_awal integer NOT NULL CHECK (harga_awal >= 0),
  promo_code_id uuid REFERENCES public.promo_codes(id) ON DELETE SET NULL,
  potongan_promo integer NOT NULL DEFAULT 0 CHECK (potongan_promo >= 0),
  total_harga integer NOT NULL CHECK (total_harga >= 0 AND total_harga = harga_awal),
  total_bayar integer NOT NULL CHECK (total_bayar >= 0 AND total_bayar = total_harga - potongan_promo),
  status_order text NOT NULL DEFAULT 'baru' CHECK (
    status_order IN ('baru', 'dikerjakan', 'revisi', 'selesai', 'batal')
  ),
  status_pembayaran text NOT NULL DEFAULT 'menunggu_pembayaran' CHECK (
    status_pembayaran IN (
      'menunggu_pembayaran',
      'bukti_diunggah',
      'lunas_terverifikasi',
      'bukti_ditolak'
    )
  ),
  batas_bayar timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  catatan_pelanggan text NOT NULL DEFAULT '',
  catatan_admin text NOT NULL DEFAULT '',
  selesai_pada timestamptz,
  link_undangan_final text,
  link_aktif_sampai date,
  link_nonaktif_pada timestamptz,
  dibatalkan_pada timestamptz,
  alasan_batal text,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_status_idx
  ON public.orders (status_order, status_pembayaran);

CREATE INDEX IF NOT EXISTS orders_pending_deadline_idx
  ON public.orders (batas_bayar)
  WHERE status_order = 'baru';

CREATE INDEX IF NOT EXISTS orders_customer_id_idx
  ON public.orders (customer_id);

CREATE INDEX IF NOT EXISTS orders_created_desc_idx
  ON public.orders (dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.order_status_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  jenis text NOT NULL CHECK (jenis IN ('status_order', 'status_pembayaran')),
  dari_status text,
  ke_status text NOT NULL,
  diubah_oleh text NOT NULL CHECK (diubah_oleh IN ('sistem', 'pelanggan', 'admin')),
  catatan text NOT NULL DEFAULT '',
  dibuat_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS order_status_logs_order_id_idx
  ON public.order_status_logs (order_id, dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  nominal integer NOT NULL CHECK (nominal >= 0),
  metode text NOT NULL DEFAULT 'QRIS' CHECK (metode = 'QRIS'),
  bukti_bayar_url text,
  status_verifikasi text NOT NULL DEFAULT 'menunggu' CHECK (
    status_verifikasi IN ('menunggu', 'terverifikasi', 'ditolak')
  ),
  diverifikasi_pada timestamptz,
  catatan_admin text NOT NULL DEFAULT '',
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS payments_one_verified_per_order_uidx
  ON public.payments (order_id)
  WHERE status_verifikasi = 'terverifikasi';

CREATE INDEX IF NOT EXISTS payments_order_id_idx
  ON public.payments (order_id, dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_invoice text NOT NULL UNIQUE CHECK (nomor_invoice ~ '^INV/NKH-[0-9]{4}-[0-9]{4,}$'),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
  nama_pelanggan text NOT NULL,
  template text NOT NULL,
  harga integer NOT NULL CHECK (harga >= 0),
  potongan_promo integer NOT NULL DEFAULT 0 CHECK (potongan_promo >= 0),
  total_bayar integer NOT NULL CHECK (total_bayar >= 0 AND total_bayar = harga - potongan_promo),
  status_bayar text NOT NULL DEFAULT 'menunggu_pembayaran' CHECK (
    status_bayar IN (
      'menunggu_pembayaran',
      'bukti_diunggah',
      'lunas_terverifikasi',
      'bukti_ditolak'
    )
  ),
  dibuat_pada timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  template_id uuid NOT NULL REFERENCES public.templates(id) ON DELETE RESTRICT,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  ulasan text NOT NULL CHECK (char_length(trim(ulasan)) BETWEEN 1 AND 300),
  nama_tampilan text NOT NULL CHECK (char_length(trim(nama_tampilan)) BETWEEN 1 AND 80),
  status_moderasi text NOT NULL DEFAULT 'menunggu_persetujuan' CHECK (
    status_moderasi IN (
      'menunggu_persetujuan',
      'disetujui',
      'ditolak',
      'disembunyikan'
    )
  ),
  urutan_tampil integer NOT NULL DEFAULT 0,
  dimoderasi_pada timestamptz,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS testimonials_moderasi_idx
  ON public.testimonials (status_moderasi, urutan_tampil ASC, dibuat_pada DESC);

CREATE TABLE IF NOT EXISTS public.site_settings (
  kunci text PRIMARY KEY,
  nilai jsonb NOT NULL,
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.set_diubah_pada()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.diubah_pada = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_order_business_rules()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.kode_order <> OLD.kode_order THEN
    RAISE EXCEPTION 'kode_order tidak boleh diubah setelah order dibuat';
  END IF;

  IF NEW.tracking_token <> OLD.tracking_token THEN
    RAISE EXCEPTION 'tracking_token tidak boleh diubah setelah order dibuat';
  END IF;

  IF NEW.status_order IN ('dikerjakan', 'revisi', 'selesai')
     AND NEW.status_pembayaran <> 'lunas_terverifikasi' THEN
    RAISE EXCEPTION 'Order hanya dapat dikerjakan setelah pembayaran Lunas / Terverifikasi';
  END IF;

  IF NEW.status_order = 'selesai' AND OLD.status_order <> 'selesai' THEN
    NEW.selesai_pada = COALESCE(NEW.selesai_pada, now());
    NEW.link_aktif_sampai = COALESCE(
      NEW.link_aktif_sampai,
      (NEW.tanggal_acara + interval '1 year')::date
    );
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_invoice_immutability()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.nomor_invoice <> OLD.nomor_invoice
     OR NEW.order_id <> OLD.order_id
     OR NEW.nama_pelanggan <> OLD.nama_pelanggan
     OR NEW.template <> OLD.template
     OR NEW.harga <> OLD.harga
     OR NEW.potongan_promo <> OLD.potongan_promo
     OR NEW.total_bayar <> OLD.total_bayar
     OR NEW.dibuat_pada <> OLD.dibuat_pada THEN
    RAISE EXCEPTION 'Snapshot invoice dan nomor_invoice bersifat immutable';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_testimonial_rules()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_order_status text;
  v_customer_id uuid;
  v_template_id uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT status_order, customer_id, template_id
      INTO v_order_status, v_customer_id, v_template_id
      FROM public.orders
      WHERE id = NEW.order_id;

    IF NOT FOUND OR v_order_status <> 'selesai' THEN
      RAISE EXCEPTION 'Testimoni hanya bisa dibuat untuk order berstatus Selesai';
    END IF;

    IF v_customer_id <> NEW.customer_id OR v_template_id <> NEW.template_id THEN
      RAISE EXCEPTION 'Testimoni harus terikat pada customer dan template order asalnya';
    END IF;

    RETURN NEW;
  END IF;

  IF NEW.order_id <> OLD.order_id
     OR NEW.customer_id <> OLD.customer_id
     OR NEW.template_id <> OLD.template_id THEN
    RAISE EXCEPTION 'Relasi order testimoni tidak boleh diubah';
  END IF;

  IF NEW.rating IS DISTINCT FROM OLD.rating
     OR NEW.ulasan IS DISTINCT FROM OLD.ulasan
     OR NEW.nama_tampilan IS DISTINCT FROM OLD.nama_tampilan THEN
    IF current_setting('app.testimonial_customer_edit', true) IS DISTINCT FROM '1'
       OR OLD.status_moderasi <> 'menunggu_persetujuan' THEN
      RAISE EXCEPTION 'Rating dan ulasan hanya bisa diubah pelanggan saat masih Menunggu Persetujuan';
    END IF;
  END IF;

  IF NEW.status_moderasi IS DISTINCT FROM OLD.status_moderasi
     AND NEW.status_moderasi <> 'menunggu_persetujuan' THEN
    NEW.dimoderasi_pada = COALESCE(NEW.dimoderasi_pada, now());
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS templates_set_diubah_pada ON public.templates;
CREATE TRIGGER templates_set_diubah_pada
  BEFORE UPDATE ON public.templates
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS customers_set_diubah_pada ON public.customers;
CREATE TRIGGER customers_set_diubah_pada
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS promo_codes_set_diubah_pada ON public.promo_codes;
CREATE TRIGGER promo_codes_set_diubah_pada
  BEFORE UPDATE ON public.promo_codes
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS orders_set_diubah_pada ON public.orders;
CREATE TRIGGER orders_set_diubah_pada
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS orders_enforce_rules ON public.orders;
CREATE TRIGGER orders_enforce_rules
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.enforce_order_business_rules();

DROP TRIGGER IF EXISTS payments_set_diubah_pada ON public.payments;
CREATE TRIGGER payments_set_diubah_pada
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS invoices_immutable ON public.invoices;
CREATE TRIGGER invoices_immutable
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.enforce_invoice_immutability();

DROP TRIGGER IF EXISTS testimonials_enforce_rules ON public.testimonials;
CREATE TRIGGER testimonials_enforce_rules
  BEFORE INSERT OR UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.enforce_testimonial_rules();

DROP TRIGGER IF EXISTS testimonials_set_diubah_pada ON public.testimonials;
CREATE TRIGGER testimonials_set_diubah_pada
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();

DROP TRIGGER IF EXISTS site_settings_set_diubah_pada ON public.site_settings;
CREATE TRIGGER site_settings_set_diubah_pada
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_diubah_pada();
