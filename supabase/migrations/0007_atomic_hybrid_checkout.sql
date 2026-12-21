DROP FUNCTION IF EXISTS public.create_order_atomic(
  text, text, text, text, uuid, text, text, date, text, text, text
);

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
  p_sumber_order text DEFAULT 'web',
  p_nama_panggilan_wanita text DEFAULT NULL,
  p_nama_panggilan_pria text DEFAULT NULL,
  p_jam_acara text DEFAULT NULL,
  p_nama_lokasi text DEFAULT NULL,
  p_kota_acara text DEFAULT NULL,
  p_detail_mempelai_acara jsonb DEFAULT '{}'::jsonb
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

  SELECT id INTO v_customer_id
    FROM public.customers
    WHERE nomor_whatsapp_normalized = p_nomor_whatsapp_normalized;

  IF NOT FOUND THEN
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
    ON CONFLICT (nomor_whatsapp_normalized) DO NOTHING
    RETURNING id INTO v_customer_id;

    IF v_customer_id IS NULL THEN
      SELECT id INTO v_customer_id
        FROM public.customers
        WHERE nomor_whatsapp_normalized = p_nomor_whatsapp_normalized;
    END IF;
  END IF;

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
    nama_panggilan_wanita,
    nama_panggilan_pria,
    jam_acara,
    nama_lokasi,
    kota_acara,
    detail_mempelai_acara,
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
    NULLIF(trim(COALESCE(p_nama_panggilan_wanita, '')), ''),
    NULLIF(trim(COALESCE(p_nama_panggilan_pria, '')), ''),
    NULLIF(trim(COALESCE(p_jam_acara, '')), ''),
    NULLIF(trim(COALESCE(p_nama_lokasi, '')), ''),
    NULLIF(trim(COALESCE(p_kota_acara, '')), ''),
    COALESCE(p_detail_mempelai_acara, '{}'::jsonb),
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

REVOKE ALL ON FUNCTION public.create_order_atomic(
  text, text, text, text, uuid, text, text, date, text, text, text,
  text, text, text, text, text, jsonb
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(
  text, text, text, text, uuid, text, text, date, text, text, text,
  text, text, text, text, text, jsonb
) TO service_role;
