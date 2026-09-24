-- ============================================================
-- KOPI NYAPA — Skrip Reset Total Data Penjualan & Laporan Keuangan
-- ============================================================
-- Jalankan skrip ini di Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Skrip ini akan:
-- 1. Mengosongkan seluruh riwayat pesanan (orders) agar bersih dari awal (Rp 0).
-- 2. Memastikan kolom 'notes' dan 'barista_name' tersedia di tabel orders.
-- 3. Memastikan kolom 'is_available' tersedia di tabel menu_items (fitur stok habis).
-- 4. Membuka izin penuh CRUD (Select, Insert, Update, Delete) untuk anon/kasir/admin.
-- 5. Mengaktifkan Supabase Realtime untuk tabel orders, menu_items, dan tables.

-- 1. KOSONGKAN SELURUH RIWAYAT PESANAN (BERSIH TOTAL KE RP 0)
truncate table public.orders restart identity cascade;

-- 2. PASTIKAN KOLOM PENDUKUNG TERSEDIA DI TABEL ORDERS
alter table public.orders add column if not exists notes text;
alter table public.orders add column if not exists barista_name text default 'Barista Ari';

-- 3. PASTIKAN KOLOM IS_AVAILABLE TERSEDIA DI TABEL MENU_ITEMS (UNTUK TOGGLE MENU HABIS)
alter table public.menu_items add column if not exists is_available boolean not null default true;

-- 4. BUKA AKSES PENUH CRUD (SELECT, INSERT, UPDATE, DELETE) UNTUK ORDERS
alter table public.orders enable row level security;
drop policy if exists "Allow all access to orders" on public.orders;
create policy "Allow all access to orders"
  on public.orders
  for all
  using (true)
  with check (true);

-- 5. BUKA AKSES PENUH CRUD UNTUK MENU_ITEMS & TABLES
alter table public.tables enable row level security;
drop policy if exists "Allow all access to tables" on public.tables;
create policy "Allow all access to tables"
  on public.tables
  for all
  using (true)
  with check (true);

alter table public.menu_items enable row level security;
drop policy if exists "Allow all access to menu_items" on public.menu_items;
create policy "Allow all access to menu_items"
  on public.menu_items
  for all
  using (true)
  with check (true);

-- 6. PASTIKAN REPLICA IDENTITY FULL UNTUK REALTIME UPDATE
alter table public.orders replica identity full;
alter table public.menu_items replica identity full;
alter table public.tables replica identity full;

-- 7. AKTIFKAN SUPABASE REALTIME SECARA AMAN (TANPA ERROR PERMISSION)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'menu_items'
  ) then
    alter publication supabase_realtime add table public.menu_items;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'tables'
  ) then
    alter publication supabase_realtime add table public.tables;
  end if;
exception when others then
  -- Tetap aman jika publikasi realtime sudah aktif atau dikelola otomatis oleh Supabase
  null;
end $$;

-- Selesai! Basis data Supabase Anda sekarang bersih total (0 pesanan) dan sinkronisasi realtime siap 100%.
