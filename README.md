# Senyap Kopi — Next.js + Supabase

Kiosk app pemesanan kopi artisanal, di-convert dari React/Vite ke **Next.js
(App Router)** dengan **Supabase** sebagai database & auth (email OTP).

## Stack

- Next.js 15 (App Router, React 19)
- Tailwind CSS v4
- Supabase (Postgres + Auth email OTP + `@supabase/ssr`)

## 1. Buat project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan isi `supabase/schema.sql` (tabel + RLS + trigger profil).
3. Jalankan isi `supabase/seed.sql` (data menu & meja awal).
4. Buka **Authentication → Providers → Email**, pastikan:
   - "Enable Email provider" aktif.
   - **Matikan** "Confirm email" / gunakan mode OTP agar user langsung dapat
     kode 6 digit lewat email (bukan magic link).
   - (Opsional) Sesuaikan template email OTP di **Authentication → Email Templates**.
5. Ambil `Project URL` dan `anon public key` dari **Settings → API**.

## 2. Konfigurasi environment

```bash
cp .env.local.example .env.local
```

Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dengan nilai dari langkah di atas.

## 3. Install & jalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000 — akan muncul layar login (masukkan email → masukkan kode OTP).

## Struktur data (Supabase)

| Tabel         | Isi                                                             |
|---------------|------------------------------------------------------------------|
| `menu_items`  | Daftar menu kopi/snack/merch (bisa diedit langsung di dashboard) |
| `tables`      | Daftar meja/lokasi duduk                                         |
| `profiles`    | 1 baris per user (favorit, meja terakhir dipilih)                |
| `orders`      | Riwayat pesanan per user. Kolom `items` berupa JSONB (snapshot cart) |

Semua tabel memakai **Row Level Security**:
- `menu_items` & `tables`: publicly readable.
- `profiles` & `orders`: user hanya bisa baca/tulis miliknya sendiri (`auth.uid()`).

## Catatan konversi dari versi asli

- State pemesanan (keranjang, navigasi antar layar) tetap di React state — ini
  murni UX kiosk, tidak perlu database.
- `MENU_ITEMS` / `TABLES` / `INITIAL_ORDERS` yang sebelumnya hardcoded di
  `src/data/menuData.ts` sekarang diambil dari Supabase saat halaman dimuat
  (`app/page.tsx`, Server Component) lalu dialirkan sebagai props.
- Saat checkout, order baru langsung di-`insert` ke tabel `orders` via
  `lib/queries.ts` — bukan lagi hanya disimpan di memori.
- Chat barista (`BaristaChatModal`) masih simulasi lokal (belum terhubung ke
  Supabase Realtime) — bisa dikembangkan lebih lanjut bila diperlukan.
- Fitur AI Gemini bawaan template AI Studio (di `package.json`/`.env.example`
  lama) tidak dipakai sama sekali oleh UI ini, jadi tidak diikutkan.
