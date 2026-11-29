-- ============================================================
-- KOPI NYAPA — MySQL Database Schema
-- Kompatibel dengan MySQL 5.7+, MySQL 8.x, dan MariaDB (XAMPP / Laragon / Cloud)
-- ============================================================

CREATE DATABASE IF NOT EXISTS `senyap_kopi` 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE `senyap_kopi`;

-- 1. TABEL: MENU ITEMS (Katalog Hidangan Kedai)
DROP TABLE IF EXISTS `menu_items`;
CREATE TABLE `menu_items` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `category` ENUM('Coffee', 'Non-Coffee', 'Snacks', 'Merchandise') NOT NULL,
  `price` INT NOT NULL,
  `image` TEXT NOT NULL,
  `description` TEXT NOT NULL,
  `tags` JSON NOT NULL,
  `is_best_seller` TINYINT(1) NOT NULL DEFAULT 0,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  `temperature` ENUM('Cold', 'Hot', 'Both') DEFAULT 'Both',
  `options` JSON NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_menu_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TABEL: TABLES (Meja & Area Zen Kedai)
DROP TABLE IF EXISTS `tables`;
CREATE TABLE `tables` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `floor` VARCHAR(100) NOT NULL,
  `area` VARCHAR(255) NOT NULL DEFAULT '',
  `capacity` INT NOT NULL DEFAULT 2,
  `status` ENUM('available', 'occupied', 'reserved', 'needs_cleaning') NOT NULL DEFAULT 'available',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. TABEL: ORDERS (Pesanan Pelanggan, Kasir, & Dapur)
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` VARCHAR(100) NOT NULL,
  `session_id` VARCHAR(100) NOT NULL DEFAULT 'session-walkin',
  `table_id` VARCHAR(50) NOT NULL,
  `order_number` VARCHAR(50) NOT NULL,
  `table_name` VARCHAR(255) NOT NULL,
  `floor` VARCHAR(100) NOT NULL,
  `items` JSON NOT NULL,
  `subtotal` INT NOT NULL DEFAULT 0,
  `discount` INT NOT NULL DEFAULT 0,
  `tax` INT NOT NULL DEFAULT 0,
  `total` INT NOT NULL DEFAULT 0,
  `payment_method` ENUM('online', 'cashier') NOT NULL,
  `payment_status` ENUM('paid', 'pending') NOT NULL,
  `status` ENUM('received', 'preparing', 'ready', 'completed', 'cancelled') NOT NULL,
  `estimated_minutes` INT NOT NULL DEFAULT 5,
  `barista_name` VARCHAR(100) DEFAULT 'Barista Ari',
  `notes` TEXT NULL,
  `promo_code` VARCHAR(100) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_orders_created_at` (`created_at` DESC),
  INDEX `idx_orders_status` (`status`),
  INDEX `idx_orders_payment_status` (`payment_status`),
  INDEX `idx_orders_table_id` (`table_id`),
  INDEX `idx_orders_order_number` (`order_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TABEL: STAFF (Akun Login Admin & Kasir)
DROP TABLE IF EXISTS `staff`;
CREATE TABLE `staff` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(100) NOT NULL DEFAULT 'Head Bar & Kasir',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
