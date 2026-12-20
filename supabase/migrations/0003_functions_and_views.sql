CREATE OR REPLACE VIEW public.approved_testimonials_public AS
SELECT
  t.id,
  t.template_id,
  tpl.nama AS template_nama,
  t.rating,
  t.ulasan,
  t.nama_tampilan,
  t.urutan_tampil,
  t.dibuat_pada
FROM public.testimonials t
JOIN public.templates tpl ON tpl.id = t.template_id
WHERE t.status_moderasi = 'disetujui'
ORDER BY t.urutan_tampil ASC, t.dimoderasi_pada DESC NULLS LAST;

CREATE OR REPLACE VIEW public.template_ratings_public AS
SELECT
  template_id,
  COUNT(*)::integer AS jumlah_ulasan,
  (ROUND(AVG(rating)::numeric * 2) / 2.0)::numeric(2, 1) AS rata_rata_rating
FROM public.testimonials
WHERE status_moderasi = 'disetujui'
GROUP BY template_id;

GRANT SELECT ON public.approved_testimonials_public TO anon, authenticated;
GRANT SELECT ON public.template_ratings_public TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_nama text,
  p_nomor_whatsapp text,
  p_nomor_whatsapp_normalized text,
  p_email text,
  p_template_id uuid,
  p_nama_mempelai_wanita text,
  p_nama_mempelai_pria text,
  p_tanggal_acara date,
  p_kode_promo text DEFAULT NULL,
  p_catatan_pelanggan text DEFAULT '',
  p_sumber_order text DEFAULT 'web'
)
RETURNS TABLE (
  order_id uuid,
  kode_order text,
  tracking_token text,
  nomor_invoice text,
  harga_awal integer,
  potongan_promo integer,
  total_bayar integer,
  batas_bayar timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_template_nama text;
  v_harga_raw jsonb;
  v_campaign_aktif_raw jsonb;
  v_harga_awal integer := 219000;
  v_promo public.promo_codes%ROWTYPE;
  v_promo_id uuid := NULL;
  v_potongan integer := 0;
  v_total_bayar integer;
  v_customer_id uuid;
  v_jakarta_year integer;
  v_seq integer;
  v_kode_order text;
  v_nomor_invoice text;
  v_order_id uuid;
  v_tracking_token text;
  v_batas_bayar timestamptz := now() + interval '24 hours';
  v_clean_code text := NULLIF(upper(trim(COALESCE(p_kode_promo, ''))), '');
  v_active_campaign_uuid uuid;
BEGIN
  SELECT nama INTO v_template_nama
    FROM public.templates
    WHERE id = p_template_id AND status_aktif = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Template tidak ditemukan atau tidak aktif';
  END IF;

  SELECT nilai INTO v_harga_raw FROM public.site_settings WHERE kunci = 'harga_normal';
  IF v_harga_raw IS NOT NULL AND jsonb_typeof(v_harga_raw) = 'number' THEN
    v_harga_awal := GREATEST(0, (v_harga_raw #>> '{}')::integer);
  END IF;

  IF v_clean_code IS NOT NULL THEN
    SELECT * INTO v_promo
      FROM public.promo_codes
      WHERE upper(trim(kode)) = v_clean_code
      FOR UPDATE;

    IF NOT FOUND
       OR v_promo.status_aktif IS NOT true
       OR now() < v_promo.berlaku_dari
       OR now() > v_promo.berlaku_sampai
       OR (v_promo.kuota IS NOT NULL AND v_promo.kuota_terpakai >= v_promo.kuota) THEN
      RAISE EXCEPTION 'Kode promo tidak bisa dipakai. Cek lagi kodenya, masa berlakunya, atau kuotanya.';
    END IF;
  ELSE
    SELECT nilai INTO v_campaign_aktif_raw
      FROM public.site_settings
      WHERE kunci = 'campaign_aktif_id';

    IF v_campaign_aktif_raw IS NOT NULL AND jsonb_typeof(v_campaign_aktif_raw) = 'string' THEN
      v_active_campaign_uuid := NULLIF(trim(v_campaign_aktif_raw #>> '{}'), '')::uuid;
      IF v_active_campaign_uuid IS NOT NULL THEN
        SELECT * INTO v_promo
          FROM public.promo_codes
          WHERE id = v_active_campaign_uuid
            AND kode IS NULL
          FOR UPDATE;
      END IF;
    END IF;
  END IF;

  IF v_promo.id IS NOT NULL
     AND v_promo.status_aktif = true
     AND now() BETWEEN v_promo.berlaku_dari AND v_promo.berlaku_sampai
     AND (v_promo.kuota IS NULL OR v_promo.kuota_terpakai < v_promo.kuota) THEN
    v_promo_id := v_promo.id;
    IF v_promo.jenis_potongan = 'nominal' THEN
      v_potongan := LEAST(v_promo.nilai_potongan, v_harga_awal);
    ELSE
      v_potongan := LEAST(ROUND((v_harga_awal::numeric * v_promo.nilai_potongan) / 100)::integer, v_harga_awal);
    END IF;

    UPDATE public.promo_codes
      SET kuota_terpakai = kuota_terpakai + 1
      WHERE id = v_promo_id;
  END IF;

  v_total_bayar := v_harga_awal - v_potongan;

  INSERT INTO public.customers (
    nama,
    nomor_whatsapp,
    nomor_whatsapp_normalized,
    email,
    sumber_order
  )
  VALUES (
    trim(p_nama),
    trim(p_nomor_whatsapp),
    p_nomor_whatsapp_normalized,
    lower(trim(p_email)),
    p_sumber_order
  )
  ON CONFLICT (nomor_whatsapp_normalized) DO UPDATE SET
    nama = EXCLUDED.nama,
    nomor_whatsapp = EXCLUDED.nomor_whatsapp,
    email = EXCLUDED.email
  RETURNING id INTO v_customer_id;

  v_jakarta_year := EXTRACT(YEAR FROM (now() AT TIME ZONE 'Asia/Jakarta'))::integer;

  INSERT INTO public.order_sequences (tahun, last_seq)
  VALUES (v_jakarta_year, 1)
  ON CONFLICT (tahun) DO UPDATE
    SET last_seq = public.order_sequences.last_seq + 1
  RETURNING last_seq INTO v_seq;

  v_kode_order := 'NKH-' || v_jakarta_year::text || '-' || lpad(v_seq::text, 4, '0');
  v_nomor_invoice := 'INV/' || v_kode_order;

  INSERT INTO public.orders (
    kode_order,
    customer_id,
    template_id,
    nama_mempelai_wanita,
    nama_mempelai_pria,
    tanggal_acara,
    harga_awal,
    promo_code_id,
    potongan_promo,
    total_harga,
    total_bayar,
    batas_bayar,
    catatan_pelanggan,
    link_aktif_sampai
  )
  VALUES (
    v_kode_order,
    v_customer_id,
    p_template_id,
    trim(p_nama_mempelai_wanita),
    trim(p_nama_mempelai_pria),
    p_tanggal_acara,
    v_harga_awal,
    v_promo_id,
    v_potongan,
    v_harga_awal,
    v_total_bayar,
    v_batas_bayar,
    COALESCE(trim(p_catatan_pelanggan), ''),
    (p_tanggal_acara + interval '1 year')::date
  )
  RETURNING id, orders.tracking_token INTO v_order_id, v_tracking_token;

  INSERT INTO public.invoices (
    nomor_invoice,
    order_id,
    nama_pelanggan,
    template,
    harga,
    potongan_promo,
    total_bayar,
    status_bayar
  )
  VALUES (
    v_nomor_invoice,
    v_order_id,
    trim(p_nama),
    v_template_nama,
    v_harga_awal,
    v_potongan,
    v_total_bayar,
    'menunggu_pembayaran'
  );

  INSERT INTO public.order_status_logs (order_id, jenis, dari_status, ke_status, diubah_oleh, catatan)
  VALUES
    (v_order_id, 'status_order', NULL, 'baru', 'sistem', 'Order dibuat'),
    (v_order_id, 'status_pembayaran', NULL, 'menunggu_pembayaran', 'sistem', 'Menunggu pembayaran QRIS 1x24 jam');

  RETURN QUERY
  SELECT
    v_order_id,
    v_kode_order,
    v_tracking_token,
    v_nomor_invoice,
    v_harga_awal,
    v_potongan,
    v_total_bayar,
    v_batas_bayar;
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_expired_orders()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row record;
  v_cancelled_count integer := 0;
BEGIN
  FOR v_row IN
    SELECT id, promo_code_id
    FROM public.orders
    WHERE status_order = 'baru'
      AND status_pembayaran IN ('menunggu_pembayaran', 'bukti_ditolak')
      AND batas_bayar < now()
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.orders
      SET status_order = 'batal',
          alasan_batal = 'lewat_batas_bayar',
          dibatalkan_pada = now()
      WHERE id = v_row.id;

    IF v_row.promo_code_id IS NOT NULL THEN
      UPDATE public.promo_codes
        SET kuota_terpakai = GREATEST(0, kuota_terpakai - 1)
        WHERE id = v_row.promo_code_id;
    END IF;

    INSERT INTO public.order_status_logs (
      order_id,
      jenis,
      dari_status,
      ke_status,
      diubah_oleh,
      catatan
    )
    VALUES (
      v_row.id,
      'status_order',
      'baru',
      'batal',
      'sistem',
      'Dibatalkan otomatis karena melewati batas waktu bayar 1x24 jam'
    );

    v_cancelled_count := v_cancelled_count + 1;
  END LOOP;

  RETURN v_cancelled_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.reactivate_cancelled_order(
  p_order_id uuid,
  p_catatan_admin text DEFAULT ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_promo public.promo_codes%ROWTYPE;
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak';
  END IF;

  SELECT * INTO v_order
    FROM public.orders
    WHERE id = p_order_id
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order tidak ditemukan';
  END IF;

  IF v_order.status_order <> 'batal' THEN
    RAISE EXCEPTION 'Hanya order berstatus Batal yang dapat diaktifkan kembali';
  END IF;

  IF v_order.promo_code_id IS NOT NULL THEN
    SELECT * INTO v_promo
      FROM public.promo_codes
      WHERE id = v_order.promo_code_id
      FOR UPDATE;

    IF NOT FOUND
       OR v_promo.status_aktif IS NOT true
       OR now() < v_promo.berlaku_dari
       OR now() > v_promo.berlaku_sampai
       OR (v_promo.kuota IS NOT NULL AND v_promo.kuota_terpakai >= v_promo.kuota) THEN
      RAISE EXCEPTION 'Promo pada order ini belum berlaku, sudah berakhir, atau kuotanya habis';
    END IF;

    UPDATE public.promo_codes
      SET kuota_terpakai = kuota_terpakai + 1
      WHERE id = v_promo.id;
  END IF;

  UPDATE public.orders
    SET status_order = 'baru',
        batas_bayar = now() + interval '24 hours',
        dibatalkan_pada = NULL,
        alasan_batal = NULL,
        catatan_admin = COALESCE(NULLIF(trim(p_catatan_admin), ''), catatan_admin)
    WHERE id = p_order_id;

  INSERT INTO public.order_status_logs (
    order_id,
    jenis,
    dari_status,
    ke_status,
    diubah_oleh,
    catatan
  )
  VALUES (
    p_order_id,
    'status_order',
    'batal',
    'baru',
    'admin',
    COALESCE(NULLIF(trim(p_catatan_admin), ''), 'Order diaktifkan kembali oleh admin')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_order_payment(
  p_payment_id uuid,
  p_status_verifikasi text,
  p_catatan_admin text DEFAULT ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_payment public.payments%ROWTYPE;
  v_order public.orders%ROWTYPE;
  v_next_order_payment_status text;
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak';
  END IF;

  IF p_status_verifikasi NOT IN ('terverifikasi', 'ditolak') THEN
    RAISE EXCEPTION 'Status verifikasi tidak valid';
  END IF;

  SELECT * INTO v_payment
    FROM public.payments
    WHERE id = p_payment_id
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan';
  END IF;

  IF v_payment.status_verifikasi = 'terverifikasi' THEN
    RAISE EXCEPTION 'Pembayaran sudah terverifikasi dan tidak dapat diverifikasi ulang';
  END IF;

  SELECT * INTO v_order
    FROM public.orders
    WHERE id = v_payment.order_id
    FOR UPDATE;

  IF v_order.status_order = 'batal' THEN
    RAISE EXCEPTION 'Order berstatus Batal tidak dapat diverifikasi; aktifkan kembali order terlebih dahulu';
  END IF;

  v_next_order_payment_status := CASE
    WHEN p_status_verifikasi = 'terverifikasi' THEN 'lunas_terverifikasi'
    ELSE 'bukti_ditolak'
  END;

  UPDATE public.payments
    SET status_verifikasi = p_status_verifikasi,
        diverifikasi_pada = now(),
        catatan_admin = COALESCE(trim(p_catatan_admin), '')
    WHERE id = p_payment_id;

  UPDATE public.orders
    SET status_pembayaran = v_next_order_payment_status
    WHERE id = v_payment.order_id;

  UPDATE public.invoices
    SET status_bayar = v_next_order_payment_status,
        payment_id = CASE
          WHEN p_status_verifikasi = 'terverifikasi' THEN p_payment_id
          ELSE payment_id
        END
    WHERE order_id = v_payment.order_id;

  INSERT INTO public.order_status_logs (
    order_id,
    jenis,
    dari_status,
    ke_status,
    diubah_oleh,
    catatan
  )
  VALUES (
    v_payment.order_id,
    'status_pembayaran',
    v_order.status_pembayaran,
    v_next_order_payment_status,
    'admin',
    COALESCE(NULLIF(trim(p_catatan_admin), ''), 'Verifikasi pembayaran oleh admin')
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_or_update_customer_testimonial(
  p_order_id uuid,
  p_tracking_token text,
  p_rating smallint,
  p_ulasan text,
  p_nama_tampilan text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_existing public.testimonials%ROWTYPE;
  v_testimonial_id uuid;
BEGIN
  SELECT * INTO v_order
    FROM public.orders
    WHERE id = p_order_id
      AND tracking_token = p_tracking_token
    FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order tidak ditemukan atau token tidak valid';
  END IF;

  IF v_order.status_order <> 'selesai' THEN
    RAISE EXCEPTION 'Testimoni hanya dapat diisi setelah order berstatus Selesai';
  END IF;

  SELECT * INTO v_existing
    FROM public.testimonials
    WHERE order_id = v_order.id
    FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.testimonials (
      order_id,
      customer_id,
      template_id,
      rating,
      ulasan,
      nama_tampilan
    )
    VALUES (
      v_order.id,
      v_order.customer_id,
      v_order.template_id,
      p_rating,
      trim(p_ulasan),
      trim(p_nama_tampilan)
    )
    RETURNING id INTO v_testimonial_id;
    RETURN v_testimonial_id;
  END IF;

  IF v_existing.status_moderasi <> 'menunggu_persetujuan' THEN
    RAISE EXCEPTION 'Testimoni sudah dimoderasi admin dan tidak bisa diubah lagi';
  END IF;

  PERFORM set_config('app.testimonial_customer_edit', '1', true);

  UPDATE public.testimonials
    SET rating = p_rating,
        ulasan = trim(p_ulasan),
        nama_tampilan = trim(p_nama_tampilan)
    WHERE id = v_existing.id;

  RETURN v_existing.id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_atomic(text, text, text, text, uuid, text, text, date, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(text, text, text, text, uuid, text, text, date, text, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.cancel_expired_orders() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_expired_orders() TO service_role;

REVOKE ALL ON FUNCTION public.reactivate_cancelled_order(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reactivate_cancelled_order(uuid, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.verify_order_payment(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_order_payment(uuid, text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.submit_or_update_customer_testimonial(uuid, text, smallint, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_or_update_customer_testimonial(uuid, text, smallint, text, text) TO service_role;
