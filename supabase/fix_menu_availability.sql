-- ============================================================
-- FIX MENU AVAILABILITY & RLS FOR MENU_ITEMS
-- Jalankan skrip ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================

-- 1. Tambahkan kolom is_available ke tabel menu_items jika belum ada
do $$
begin
  if not exists (
    select 1 
    from information_schema.columns 
    where table_schema = 'public' 
      and table_name = 'menu_items' 
      and column_name = 'is_available'
  ) then
    alter table public.menu_items add column is_available boolean not null default true;
  end if;
end $$;

-- 2. Pastikan RLS aktif dan izinkan seluruh akses CRUD (SELECT, INSERT, UPDATE, DELETE) untuk anon
alter table public.menu_items enable row level security;

drop policy if exists "Allow all access to menu_items" on public.menu_items;
drop policy if exists "Allow anon read menu_items" on public.menu_items;
drop policy if exists "Allow anon update menu_items" on public.menu_items;
drop policy if exists "Allow anon insert menu_items" on public.menu_items;
drop policy if exists "Allow anon delete menu_items" on public.menu_items;

create policy "Allow all access to menu_items"
  on public.menu_items
  for all
  using (true)
  with check (true);

-- 3. Pastikan realtime publication mencakup menu_items
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'menu_items'
  ) then
    alter publication supabase_realtime add table public.menu_items;
  end if;
exception
  when undefined_object then
    create publication supabase_realtime for table public.menu_items;
end $$;

-- 4. Reload schema cache Supabase PostgREST
notify pgrst, 'reload schema';
