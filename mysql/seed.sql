-- ============================================================
-- KOPI NYAPA — MySQL Initial Seed Data
-- ============================================================

USE `senyap_kopi`;

-- 1. SEED DATA MENU ITEMS
INSERT INTO `menu_items` (`id`, `name`, `category`, `price`, `image`, `description`, `tags`, `is_best_seller`, `is_available`, `temperature`, `options`) VALUES
(
  'cf-01',
  'Aren Latte',
  'Coffee',
  28000,
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80',
  'Smooth espresso combined with organic palm sugar and creamy milk for a nostalgic sweetness. A serene blend of our house-roasted Arabica.',
  '["SIGNATURE", "BESTSELLER", "HOT / ICED"]',
  1,
  1,
  'Both',
  '{"sugarLevels": ["0%", "25%", "50%", "75%", "100%"], "iceLevels": ["Tanpa Es", "Sedikit", "Normal", "Ekstra Es"], "milks": [{"name": "Fresh Milk", "priceDelta": 0}, {"name": "Oat Milk", "priceDelta": 8000}]}'
),
(
  'cf-02',
  'Cold Brew',
  'Coffee',
  35000,
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  'Slow-steeped for 12 hours for a clean, low-acid finish with notes of dark chocolate, stone fruit, and vanilla bean.',
  '["COLD", "BESTSELLER"]',
  1,
  1,
  'Cold',
  '{"sugarLevels": ["0%", "25%", "50%"], "iceLevels": ["Normal", "Sedikit"]}'
),
(
  'cf-03',
  'Kyoto Cold Brew Reserve',
  'Coffee',
  38000,
  'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  'Ekstraksi lambat tetes demi tetes melalui menara kaca hening selama 12 jam, menghasilkan cita rasa buah ara kering dan kakao murni.',
  '["SIGNATURE", "LIMITED", "COLD"]',
  1,
  1,
  'Cold',
  '{"sugarLevels": ["0%", "50%"], "iceLevels": ["Normal"]}'
),
(
  'cf-04',
  'Iced Dirty Matcha',
  'Coffee',
  38000,
  'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80',
  'Perpaduan seremonial matcha Uji Kyoto dengan satu shot espresso Arabica pekat dan busa susu lembut bercita rasa umami.',
  '["SIGNATURE", "BESTSELLER", "COLD"]',
  1,
  1,
  'Cold',
  '{"sugarLevels": ["0%", "25%", "50%", "75%", "100%"], "iceLevels": ["Tanpa Es", "Sedikit", "Normal", "Ekstra Es"]}'
),
(
  'cf-05',
  'V60 Flores Bajawa',
  'Coffee',
  38000,
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
  'Seduhan manual pour-over dengan biji kopi pegunungan Flores, aroma karamel, sentuhan floral citrus, dan akhir rasa manis seimbang.',
  '["SINGLE ORIGIN", "HOT"]',
  0,
  1,
  'Hot',
  '{"sugarLevels": ["0% Tanpa Gula"]}'
),
(
  'cf-06',
  'Cold Drip Geisha Reserve',
  'Coffee',
  39000,
  'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
  'Varietas Geisha langka diseduh hening tetesan dingin selama 14 jam. Profil melati, bergamot, dan madu liar.',
  '["RESERVE", "LIMITED"]',
  0,
  1,
  'Cold',
  '{"sugarLevels": ["0%"]}'
),
(
  'nc-01',
  'Earl Grey Bergamot Artisan Tea',
  'Non-Coffee',
  32000,
  'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
  'Teh hitam premium berpadu minyak bergamot organik asal Calabria, Italia, disajikan hangat dengan aroma menenangkan.',
  '["ARTISAN TEA", "HOT"]',
  0,
  1,
  'Hot',
  '{"sugarLevels": ["0%", "50%", "100%"]}'
),
(
  'nc-02',
  'Genmaicha Roasted Green Tea',
  'Non-Coffee',
  30000,
  'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
  'Teh hijau Jepang dengan beras merah panggang harum, memberi ketenangan dan relaksasi alami bagi jiwa yang letih.',
  '["ORGANIC", "HOT / ICED"]',
  0,
  1,
  'Both',
  '{"sugarLevels": ["0%", "50%"]}'
),
(
  'sn-01',
  'Canelé Vanilla Bourbon',
  'Snacks',
  28000,
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  'Kudapan tradisional Bordeaux dengan kerak karamel renyah di luar dan bagian dalam yang lembut harum vanila bourbon Madagascar.',
  '["PASTRY", "BESTSELLER"]',
  1,
  1,
  NULL,
  NULL
),
(
  'sn-02',
  'French Butter Croissant',
  'Snacks',
  28000,
  'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
  'Lapisan pastry mentega Prancis yang renyah keemasan, dipanggang segar setiap pagi untuk menemani seduhan kopi Anda.',
  '["BAKERY", "FRESH"]',
  0,
  1,
  NULL,
  NULL
),
(
  'sn-03',
  'Earl Grey Scone',
  'Snacks',
  30000,
  'https://images.unsplash.com/photo-1586040140378-b5634cb4c8fc?auto=format&fit=crop&w=600&q=80',
  'Scone lembut berinfusi teh Earl Grey dengan lapisan gula bergamot floral. Tekstur padat lembut khas kedai kopi artisanal.',
  '["PASTRY", "AFTERNOON"]',
  0,
  1,
  NULL,
  NULL
)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `category` = VALUES(`category`),
  `price` = VALUES(`price`),
  `image` = VALUES(`image`),
  `description` = VALUES(`description`),
  `tags` = VALUES(`tags`),
  `is_best_seller` = VALUES(`is_best_seller`),
  `is_available` = VALUES(`is_available`),
  `temperature` = VALUES(`temperature`),
  `options` = VALUES(`options`);

-- 2. SEED DATA TABLES (Area Zen & Meja Kedai)
INSERT INTO `tables` (`id`, `name`, `floor`, `area`, `capacity`, `status`) VALUES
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
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `floor` = VALUES(`floor`),
  `area` = VALUES(`area`),
  `capacity` = VALUES(`capacity`),
  `status` = VALUES(`status`);

-- 3. SEED INITIAL ORDERS (Pesanan Demo)
INSERT INTO `orders` (`id`, `session_id`, `table_id`, `order_number`, `table_name`, `floor`, `items`, `subtotal`, `discount`, `tax`, `total`, `payment_method`, `payment_status`, `status`, `estimated_minutes`, `barista_name`, `created_at`) VALUES
(
  '84290000-0000-0000-0000-000000000001',
  'session-demo-8429',
  'mb-04',
  '#SK-8429',
  'Meja 04',
  'Area Hening (Zen Garden)',
  '[{"cartItemId": "seed-1", "quantity": 1, "unitPrice": 38000, "itemTotal": 38000, "specialInstructions": "Manis 50% · Es Normal · Extra Shot", "menuItem": {"name": "Iced Dirty Matcha", "price": 38000, "image": "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=300&q=80"}}, {"cartItemId": "seed-2", "quantity": 1, "unitPrice": 28000, "itemTotal": 28000, "specialInstructions": "Hangatkan sebentar", "menuItem": {"name": "Canelé Vanilla Bourbon", "price": 28000, "image": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80"}}]',
  66000,
  0,
  6600,
  72600,
  'online',
  'paid',
  'preparing',
  5,
  'Barista Ari',
  NOW() - INTERVAL 4 MINUTE
),
(
  '84300000-0000-0000-0000-000000000002',
  'session-demo-8430',
  'bar-01',
  '#SK-8430',
  'Bar Counter 01',
  'Slow Bar Experience',
  '[{"cartItemId": "seed-3", "quantity": 1, "unitPrice": 38000, "itemTotal": 38000, "specialInstructions": "Oat Milk · Less Sweet", "menuItem": {"name": "Aren Latte", "price": 38000, "image": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=300&q=80"}}, {"cartItemId": "seed-4", "quantity": 1, "unitPrice": 35000, "itemTotal": 35000, "specialInstructions": "Normal Ice", "menuItem": {"name": "Cold Brew", "price": 35000, "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=300&q=80"}}]',
  73000,
  0,
  7300,
  80300,
  'cashier',
  'pending',
  'received',
  8,
  'Barista Kihan',
  NOW() - INTERVAL 2 MINUTE
)
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);

-- 4. SEED STAFF (Akun Login Admin & Kasir)
-- Akun demo default:
-- Email: admin@kopinyapa.com | Password: password123
-- Email: kasir@kopinyapa.com | Password: password123
INSERT INTO `staff` (`id`, `name`, `email`, `password`, `role`) VALUES
('staff-01', 'Barista Arya', 'admin@kopinyapa.com', 'password123', 'Head Bar & Kasir'),
('staff-02', 'Kasir Kihan', 'kasir@kopinyapa.com', 'password123', 'Kasir')
ON DUPLICATE KEY UPDATE 
  `name` = VALUES(`name`),
  `role` = VALUES(`role`),
  `password` = VALUES(`password`);
