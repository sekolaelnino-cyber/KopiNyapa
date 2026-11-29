-- ============================================================
-- KOPI NYAPA — Supabase Database Schema
-- Mendukung Sinkronisasi Real-Time, CRUD Menu, Meja, dan Pesanan
-- ============================================================

-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query -> Run

-- 0. BERSIHKAN TABEL LAMA (JIKA ADA)
drop table if exists public.orders cascade;
drop table if exists public.menu_items cascade;
drop table if exists public.tables cascade;

-- 1. TABEL: MENU ITEMS (Katalog Hidangan Kedai)
create table public.menu_items (
  id              text primary key,
  name            text not null,
  category        text not null check (category in ('Coffee', 'Non-Coffee', 'Snacks', 'Merchandise')),
  price           integer not null,
  image           text not null,
  description     text not null default '',
  tags            text[] not null default '{}',
  is_best_seller  boolean not null default false,
  is_available    boolean not null default true,
  temperature     text check (temperature in ('Cold', 'Hot', 'Both')),
  options         jsonb,
  created_at      timestamptz not null default now()
);

-- 2. TABEL: TABLES (Meja & Area Zen Kedai)
create table public.tables (
  id          text primary key,
  name        text not null,
  floor       text not null,
  area        text not null default '',
  capacity    integer not null default 2,
  status      text not null default 'available' check (status in ('available', 'occupied', 'reserved', 'needs_cleaning')),
  created_at  timestamptz not null default now()
);

-- 3. TABEL: ORDERS (Antrean Pesanan, Kasir, & Pelacak Seduh)
create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  session_id         text not null default 'session-walkin',
  table_id           text not null,
  order_number       text not null,
  table_name         text not null,
  floor              text not null,
  items              jsonb not null default '[]',
  subtotal           integer not null default 0,
  discount           integer not null default 0,
  tax                integer not null default 0,
  total              integer not null default 0,
  payment_method     text not null check (payment_method in ('online', 'cashier')),
  payment_status     text not null check (payment_status in ('paid', 'pending')),
  status             text not null check (status in ('received', 'preparing', 'ready', 'completed', 'cancelled')),
  estimated_minutes  integer not null default 5,
  barista_name       text default 'Barista Ari',
  notes              text,
  promo_code         text,
  created_at         timestamptz not null default now()
);

-- Indeks performa pencarian
create index idx_orders_created_at on public.orders (created_at desc);
create index idx_orders_status on public.orders (status);
create index idx_orders_payment_status on public.orders (payment_status);
create index idx_orders_table_id on public.orders (table_id);
create index idx_menu_category on public.menu_items (category);

-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- Membuka akses penuh CRUD untuk role anon (kunci publik) agar POS Kasir, Dapur, & Pelanggan
-- dapat melakukan operasi baca & tulis langsung secara instan tanpa kendala auth.
alter table public.menu_items enable row level security;
alter table public.tables enable row level security;
alter table public.orders enable row level security;

create policy "Allow all access to menu_items"
  on public.menu_items
  for all
  using (true)
  with check (true);

create policy "Allow all access to tables"
  on public.tables
  for all
  using (true)
  with check (true);

create policy "Allow all access to orders"
  on public.orders
  for all
  using (true)
  with check (true);

-- 5. AKTIFKAN SUPABASE REALTIME (WEBSOCKET)
-- Memungkinkan perubahan pesanan dari Dapur langsung memicu animasi live di ponsel pelanggan,
-- dan pesanan baru dari meja langsung berdering di layar Dapur/Kasir.
begin;
  -- Coba tambahkan tabel ke publikasi realtime Supabase
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for table public.orders, public.menu_items, public.tables;
commit;