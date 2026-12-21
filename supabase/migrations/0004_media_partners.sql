CREATE TABLE IF NOT EXISTS public.media_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nama text NOT NULL CHECK (char_length(trim(nama)) > 0),
  logo_url text NOT NULL CHECK (char_length(trim(logo_url)) > 0),
  link_url text,
  kategori text,
  urutan_tampil integer NOT NULL DEFAULT 0 CHECK (urutan_tampil >= 0),
  status_aktif boolean NOT NULL DEFAULT true,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS media_partners_active_order_idx
  ON public.media_partners (status_aktif, urutan_tampil ASC, dibuat_pada ASC);

ALTER TABLE public.media_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active media partners" ON public.media_partners;
CREATE POLICY "Public can view active media partners"
  ON public.media_partners
  FOR SELECT
  USING (status_aktif = true);

DROP POLICY IF EXISTS "Admin can manage media partners" ON public.media_partners;
CREATE POLICY "Admin can manage media partners"
  ON public.media_partners
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.user_id = auth.uid()
    )
  );
