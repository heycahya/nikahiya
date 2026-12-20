# Panduan Setup Database & Auth Supabase (`web-nikahiya`)

## 1. Jalankan Migrasi & Seed Data

Buka **Supabase Dashboard → SQL Editor** dan jalankan berkas-berkas berikut secara berurutan:

1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_storage_and_rls.sql`
3. `supabase/migrations/0003_functions_and_views.sql`
4. `supabase/seed.sql`

> Jangan menjalankan seed dummy untuk `customers`, `orders`, `payments`, `invoices`, `testimonials`, atau promo aktif di produksi (`PRD Section 12`).

## 2. Buat 1 Akun Admin Tunggal

1. Buka **Authentication → Providers → Email** di Supabase Dashboard, matikan opsi **Enable sign ups** (Allow new users to sign up = OFF) agar tidak ada pendaftaran akun publik.
2. Buka **Authentication → Users → Add user → Create new user**, buat akun admin tunggal Nikahiya.id (centang **Auto Confirm User**).
3. Salin `User UID` dan email akun tersebut, lalu jalankan di **SQL Editor**:

```sql
INSERT INTO public.admin_users (user_id, email)
VALUES ('<USER_UID_DARI_SUPABASE_AUTH>', '<EMAIL_ADMIN>')
ON CONFLICT (user_id) DO NOTHING;
```

## 3. Verifikasi Environment Lokal

Pastikan `.env.local` (di root project, ter-ignore oleh Git) sudah berisi nilai dari **Project Settings → API**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(khusus server Next.js, jangan pernah diberi prefix `NEXT_PUBLIC_`)*
