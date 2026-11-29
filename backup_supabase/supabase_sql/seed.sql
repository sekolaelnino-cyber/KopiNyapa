-- ============================================================
-- KOPI NYAPA — Initial Seed Data
-- ============================================================

-- Jalankan skrip ini setelah schema.sql di Supabase SQL Editor

-- 1. SEED DATA MENU ITEMS
insert into public.menu_items (id, name, category, price, image, description, tags, is_best_seller, is_available, temperature, options) values
(
  'cf-01',
  'Aren Latte',
  'Coffee',
  28000,
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
  'Smooth espresso combined with organic palm sugar and creamy milk for a nostalgic sweetness. A serene blend of our house-roasted Arabica.',
  array['SIGNATURE', 'BESTSELLER', 'HOT / ICED'],
  true,
  true,
  'Both',
  '{"sugarLevels": ["0%", "25%", "50%", "75%", "100%"], "iceLevels": ["Tanpa Es", "Sedikit", "Normal", "Ekstra Es"], "milks": [{"name": "Fresh Milk", "priceDelta": 0}, {"name": "Oat Milk", "priceDelta": 8000}]}'::jsonb
),
(
  'cf-02',
  'Cold Brew',
  'Coffee',
  35000,
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  'Slow-steeped for 12 hours for a clean, low-acid finish with notes of dark chocolate, stone fruit, and vanilla bean.',
  array['COLD', 'BESTSELLER'],
  true,
  true,
  'Cold',
  '{"sugarLevels": ["0%", "25%", "50%"], "iceLevels": ["Normal", "Sedikit"]}'::jsonb
),
(
  'cf-03',
  'Kyoto Cold Brew Reserve',
  'Coffee',
  42000,
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  'Ekstraksi lambat tetes demi tetes melalui menara kaca hening selama 12 jam, menghasilkan cita rasa buah ara kering dan kakao murni.',
  array['SIGNATURE', 'LIMITED', 'COLD'],
  true,
  true,
  'Cold',
  '{"sugarLevels": ["0%", "50%"], "iceLevels": ["Normal"]}'::jsonb
),
(
  'cf-04',
  'Iced Dirty Matcha',
  'Coffee',
  57000,
  'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80',
  'Perpaduan seremonial matcha Uji Kyoto dengan satu shot espresso Arabica pekat dan busa susu lembut bercita rasa umami.',
  array['SIGNATURE', 'BESTSELLER', 'COLD'],
  true,
  true,
  'Cold',
  '{"sugarLevels": ["0%", "25%", "50%", "75%", "100%"], "iceLevels": ["Tanpa Es", "Sedikit", "Normal", "Ekstra Es"]}'::jsonb
),
(
  'cf-05',
  'V60 Flores Bajawa',
  'Coffee',
  38000,
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
  'Seduhan manual pour-over dengan biji kopi pegunungan Flores, aroma karamel, sentuhan floral citrus, dan akhir rasa manis seimbang.',
  array['SINGLE ORIGIN', 'HOT'],
  false,
  true,
  'Hot',
  '{"sugarLevels": ["0% Tanpa Gula"]}'::jsonb
),
(
  'cf-06',
  'Cold Drip Geisha Reserve',
  'Coffee',
  48000,
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  'Varietas Geisha langka diseduh hening tetesan dingin selama 14 jam. Profil melati, bergamot, dan madu liar.',
  array['RESERVE', 'LIMITED'],
  false,
  true,
  'Cold',
  '{"sugarLevels": ["0%"]}'::jsonb
),
(
  'nc-01',
  'Earl Grey Bergamot Artisan Tea',
  'Non-Coffee',
  32000,
  'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
  'Teh hitam premium berpadu minyak bergamot organik asal Calabria, Italia, disajikan hangat dengan aroma menenangkan.',
  array['ARTISAN TEA', 'HOT'],
  false,
  true,
  'Hot',
  '{"sugarLevels": ["0%", "50%", "100%"]}'::jsonb
),
(
  'nc-02',
  'Genmaicha Roasted Green Tea',
  'Non-Coffee',
  30000,
  'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
  'Teh hijau Jepang dengan beras merah panggang harum, memberi ketenangan dan relaksasi alami bagi jiwa yang letih.',
  array['ORGANIC', 'HOT / ICED'],
  false,
  true,
  'Both',
  '{"sugarLevels": ["0%", "50%"]}'::jsonb
),
(
  'sn-01',
  'Canelé Vanilla Bourbon',
  'Snacks',
  28000,
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  'Kudapan tradisional Bordeaux dengan kerak karamel renyah di luar dan bagian dalam yang lembut harum vanila bourbon Madagascar.',
  array['PASTRY', 'BESTSELLER'],
  true,
  true,
  null,
  null
),
(
  'sn-02',
  'French Butter Croissant',
  'Snacks',
  28000,
  'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
  'Lapisan pastry mentega Prancis yang renyah keemasan, dipanggang segar setiap pagi untuk menemani seduhan kopi Anda.',
  array['BAKERY', 'FRESH'],
  false,
  true,
  null,
  null
),
(
  'sn-03',
  'Earl Grey Scone',
  'Snacks',
  30000,
  'https://images.unsplash.com/photo-1586040140378-b5634cb4c8fc?auto=format&fit=crop&w=600&q=80',
  'Scone lembut berinfusi teh Earl Grey dengan lapisan gula bergamot floral. Tekstur padat lembut khas kedai kopi artisanal.',
  array['PASTRY', 'AFTERNOON'],
  false,
  true,
  null,
  null
)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  image = excluded.image,
  description = excluded.description,
  tags = excluded.tags,
  is_best_seller = excluded.is_best_seller,
  is_available = excluded.is_available;

-- 2. SEED DATA TABLES (Area Zen & Meja Kedai)
insert into public.tables (id, name, floor, area, capacity, status) values
('mb-01', 'Meja 01', 'Lantai 1', 'Area Zen Garden', 2, 'available'),
('mb-02', 'Meja 02', 'Lantai 1', 'Kolam Ikan Koi', 4, 'occupied'),
('mb-03', 'Meja 03', 'Lantai 1', 'Sudut Membaca Hening', 2, 'available'),
('mb-04', 'Meja 04', 'Lantai 1', 'Area Hening (Zen Garden)', 2, 'occupied'),
('mb-05', 'Meja 05', 'Lantai 1', 'Taman Bambu', 4, 'available'),
('mb-06', 'Meja 06', 'Lantai 1', 'Taman Bambu', 4, 'available'),
('mb-07', 'Meja 07', 'Lantai 1', 'Area Kolam Ikan', 2, 'available'),
('mb-08', 'Meja 08', 'Lantai 1', 'Gazebo Kayu', 6, 'reserved'),
('mb-09', 'Meja 09', 'Lantai 1', 'Taman Bambu', 4, 'occupied'),
('mb-10', 'Meja 10', 'Lantai 2', 'Balkon Atas Terbuka', 2, 'available'),
('mb-11', 'Meja 11', 'Lantai 2', 'Ruang Fokus & Kerja', 2, 'occupied'),
('mb-12', 'Meja 12', 'Lantai 2', 'Ruang Diskusi Hening', 4, 'available'),
('bar-01', 'Bar Counter 01', 'Slow Bar', 'Slow Bar Experience', 1, 'occupied'),
('bar-02', 'Bar Counter 02', 'Slow Bar', 'Slow Bar Experience', 1, 'available')
on conflict (id) do update set
  name = excluded.name,
  floor = excluded.floor,
  area = excluded.area,
  capacity = excluded.capacity,
  status = excluded.status;

-- 3. SEED INITIAL ORDERS (Pesanan Demo yang Terhubung)
insert into public.orders (id, session_id, table_id, order_number, table_name, floor, items, subtotal, discount, tax, total, payment_method, payment_status, status, estimated_minutes, barista_name, created_at) values
(
  '84290000-0000-0000-0000-000000000001',
  'session-demo-8429',
  'mb-04',
  '#SK-8429',
  'Meja 04',
  'Area Hening (Zen Garden)',
  '[{"cartItemId": "seed-1", "quantity": 1, "unitPrice": 57000, "itemTotal": 57000, "specialInstructions": "Manis 50% · Es Normal · Extra Shot", "menuItem": {"name": "Iced Dirty Matcha", "price": 57000, "image": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=300&q=80"}}, {"cartItemId": "seed-2", "quantity": 1, "unitPrice": 28000, "itemTotal": 28000, "specialInstructions": "Hangatkan sebentar", "menuItem": {"name": "Canelé Vanilla Bourbon", "price": 28000, "image": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80"}}]'::jsonb,
  85000,
  0,
  8500,
  93500,
  'online',
  'paid',
  'preparing',
  5,
  'Barista Ari',
  now() - interval '4 minutes'
),
(
  '84300000-0000-0000-0000-000000000002',
  'session-demo-8430',
  'bar-01',
  '#SK-8430',
  'Bar Counter 01',
  'Slow Bar Experience',
  '[{"cartItemId": "seed-3", "quantity": 1, "unitPrice": 38000, "itemTotal": 38000, "specialInstructions": "Oat Milk · Less Sweet", "menuItem": {"name": "Aren Latte", "price": 38000, "image": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=300&q=80"}}, {"cartItemId": "seed-4", "quantity": 1, "unitPrice": 35000, "itemTotal": 35000, "specialInstructions": "Normal Ice", "menuItem": {"name": "Cold Brew", "price": 35000, "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=300&q=80"}}]'::jsonb,
  73000,
  0,
  7300,
  80300,
  'cashier',
  'pending',
  'received',
  8,
  'Barista Kihan',
  now() - interval '2 minutes'
)
on conflict (id) do nothing;