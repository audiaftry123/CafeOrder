CREATE DATABASE IF NOT EXISTS cafeorder_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cafeorder_db;

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'cashier') NOT NULL DEFAULT 'cashier',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon VARCHAR(80) DEFAULT '',
  display_order INT NOT NULL DEFAULT 0,
  deleted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_categories_order (display_order),
  INDEX idx_categories_deleted (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredients (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  unit VARCHAR(20) NOT NULL,
  stock DECIMAL(12,2) NOT NULL DEFAULT 0,
  minimum_stock DECIMAL(12,2) NOT NULL DEFAULT 0,
  cost_per_unit DECIMAL(12,2) NOT NULL DEFAULT 0,
  deleted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_ingredients_stock (stock),
  INDEX idx_ingredients_deleted (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tables` (
  id CHAR(36) PRIMARY KEY,
  table_number VARCHAR(10) NOT NULL UNIQUE,
  qr_code_url TEXT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  capacity INT NOT NULL DEFAULT 4,
  location VARCHAR(120) NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'Kosong',
  deleted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tables_number (table_number),
  INDEX idx_tables_deleted (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menus (
  id CHAR(36) PRIMARY KEY,
  category_id CHAR(36) NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  price INT NOT NULL,
  image_url TEXT NOT NULL,
  image_public_id VARCHAR(255) NOT NULL DEFAULT '',
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  is_popular TINYINT(1) NOT NULL DEFAULT 0,
  is_recommended TINYINT(1) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  preparation_time_minutes INT NULL,
  deleted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_menus_category (category_id),
  INDEX idx_menus_available (is_available),
  INDEX idx_menus_deleted (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_variants (
  id CHAR(36) PRIMARY KEY,
  menu_id CHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  type ENUM('size', 'sugar', 'ice', 'topping') NOT NULL,
  additional_price INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_menu_variants_menu (menu_id),
  INDEX idx_menu_variants_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_ingredients (
  menu_id CHAR(36) NOT NULL,
  ingredient_id CHAR(36) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (menu_id, ingredient_id),
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON UPDATE CASCADE ON DELETE CASCADE,
  FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id CHAR(36) PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  table_id CHAR(36) NOT NULL,
  table_number VARCHAR(10) NOT NULL,
  customer_name VARCHAR(150) NOT NULL DEFAULT '',
  subtotal INT NOT NULL DEFAULT 0,
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0.10,
  tax_amount INT NOT NULL DEFAULT 0,
  service_fee INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  payment_method VARCHAR(60) NOT NULL,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'Belum Bayar',
  order_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  notes TEXT NOT NULL,
  stock_deducted_at DATETIME NULL,
  completed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES `tables`(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_orders_number (order_number),
  INDEX idx_orders_status (order_status),
  INDEX idx_orders_created (created_at),
  INDEX idx_orders_table (table_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  menu_id CHAR(36) NOT NULL,
  menu_name_snapshot VARCHAR(150) NOT NULL,
  menu_image_snapshot TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price INT NOT NULL DEFAULT 0,
  variants_price INT NOT NULL DEFAULT 0,
  subtotal INT NOT NULL DEFAULT 0,
  notes TEXT NOT NULL,
  selected_variants_json LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_order_items_order (order_id),
  INDEX idx_order_items_menu (menu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_item_variants (
  id CHAR(36) PRIMARY KEY,
  order_item_id CHAR(36) NOT NULL,
  variant_name VARCHAR(120) NOT NULL,
  variant_type ENUM('size', 'sugar', 'ice', 'topping') NOT NULL,
  additional_price INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON UPDATE CASCADE ON DELETE CASCADE,
  INDEX idx_order_item_variants_item (order_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payments (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL UNIQUE,
  amount INT NOT NULL DEFAULT 0,
  payment_method VARCHAR(60) NOT NULL,
  payment_status VARCHAR(30) NOT NULL,
  reference_number VARCHAR(120) NOT NULL DEFAULT '',
  paid_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS promos (
  id TINYINT UNSIGNED PRIMARY KEY,
  label VARCHAR(100) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL DEFAULT '',
  subtitle VARCHAR(255) NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  video_url TEXT NULL,
  media_type ENUM('image','video') NOT NULL DEFAULT 'image',
  image_public_id VARCHAR(255) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  theme ENUM('dark','light') NOT NULL DEFAULT 'dark',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO promos (id, label, title, subtitle, image_url, image_public_id, is_active, theme) VALUES
(1, 'Special Coffee Hour', 'Diskon 20% Minuman Es Kopi Susu', 'Setiap hari jam 14:00 - 17:00 WIB', '', '', 1, 'dark'),
(2, 'Combo Artisan Hemat', 'Kopi Aren + Butter Croissant', 'Hemat Rp 10.000 (Hanya Rp 38.000)', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80', '', 1, 'light');

CREATE TABLE IF NOT EXISTS settings (
  id TINYINT UNSIGNED PRIMARY KEY,
  cafe_name VARCHAR(150) NOT NULL,
  tagline VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone_number VARCHAR(50) NOT NULL,
  wifi_ssid VARCHAR(120) NOT NULL,
  wifi_password VARCHAR(120) NOT NULL,
  tax_percent DECIMAL(5,2) NOT NULL DEFAULT 10,
  service_fee_percent DECIMAL(5,2) NOT NULL DEFAULT 5,
  currency VARCHAR(10) NOT NULL DEFAULT 'IDR',
  auto_deduct_stock TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO users (id, name, email, password_hash, role) VALUES
('user-admin', 'Cafe Admin', 'admin@cafeorder.com', '$2a$10$Vn3UDaekU9IYkuqTOrwLpe8V7AnV0xCV/.6twOx.68.Kt3boOxulS', 'admin'),
('user-cashier', 'Cafe Cashier', 'kasir@cafeorder.com', '$2a$10$LkZrA5klt6s66FEGEasfQe/kdyj4WtuyK6GT.4DZy5OpbS2R2o/dW', 'cashier');

INSERT IGNORE INTO categories (id, name, slug, description, icon, display_order) VALUES
('cat-coffee', 'Coffee', 'coffee', 'Aneka kopi spesial', 'Coffee', 1),
('cat-noncoffee', 'Non Coffee', 'non-coffee', 'Minuman non kopi', 'CupSoda', 2),
('cat-pastry', 'Pastry', 'pastry', 'Snack dan roti', 'Croissant', 3);

INSERT IGNORE INTO ingredients (id, name, unit, stock, minimum_stock, cost_per_unit) VALUES
('ing-beans', 'Biji Kopi', 'gram', 5000, 1500, 0.35),
('ing-milk', 'Susu', 'ml', 12000, 3000, 0.02),
('ing-tea', 'Green Tea', 'gram', 2000, 500, 0.18),
('ing-croissant', 'Croissant', 'pcs', 40, 10, 8000);

INSERT IGNORE INTO `tables` (id, table_number, qr_code_url, is_active, capacity, location, status) VALUES
('table-01', '01', 'http://localhost:5173/menu?table=01', 1, 2, 'Indoor', 'Kosong'),
('table-02', '02', 'http://localhost:5173/menu?table=02', 1, 4, 'Window', 'Kosong'),
('table-03', '03', 'http://localhost:5173/menu?table=03', 1, 4, 'Outdoor', 'Kosong');

INSERT IGNORE INTO menus (id, category_id, name, description, price, image_url, image_public_id, is_available, is_popular, is_recommended, stock, preparation_time_minutes) VALUES
('menu-americano', 'cat-coffee', 'Americano', 'Espresso dengan air panas', 22000, 'https://images.unsplash.com/photo-1494314671902-399b18174975?auto=format&fit=crop&w=800&q=80', '', 1, 1, 1, 100, 5),
('menu-latte', 'cat-coffee', 'Cafe Latte', 'Espresso dengan susu steamed', 30000, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80', '', 1, 1, 0, 80, 7),
('menu-matcha', 'cat-noncoffee', 'Matcha Latte', 'Matcha premium dengan susu segar', 32000, 'https://images.unsplash.com/photo-1515823662972-da6a2e4eae2c?auto=format&fit=crop&w=800&q=80', '', 1, 0, 1, 60, 6),
('menu-croissant', 'cat-pastry', 'Butter Croissant', 'Croissant renyah dan buttery', 22000, 'https://images.unsplash.com/photo-1541599540903-216a46ca1dc0?auto=format&fit=crop&w=800&q=80', '', 1, 1, 0, 40, 4);

INSERT IGNORE INTO menu_variants (id, menu_id, name, type, additional_price) VALUES
('var-am-size-r', 'menu-americano', 'Regular (12oz)', 'size', 0),
('var-am-size-l', 'menu-americano', 'Large (16oz)', 'size', 5000),
('var-lt-size-r', 'menu-latte', 'Regular (12oz)', 'size', 0),
('var-lt-size-l', 'menu-latte', 'Large (16oz)', 'size', 5000),
('var-mt-size-r', 'menu-matcha', 'Regular (12oz)', 'size', 0),
('var-mt-size-l', 'menu-matcha', 'Large (16oz)', 'size', 5000);

INSERT IGNORE INTO menu_ingredients (menu_id, ingredient_id, quantity, unit) VALUES
('menu-americano', 'ing-beans', 18, 'gram'),
('menu-latte', 'ing-beans', 18, 'gram'),
('menu-latte', 'ing-milk', 180, 'ml'),
('menu-matcha', 'ing-tea', 16, 'gram'),
('menu-matcha', 'ing-milk', 200, 'ml'),
('menu-croissant', 'ing-croissant', 1, 'pcs');

INSERT IGNORE INTO settings (id, cafe_name, tagline, address, phone_number, wifi_ssid, wifi_password, tax_percent, service_fee_percent, currency, auto_deduct_stock) VALUES
(1, 'CafeOrder', 'Smart QR Cafe Menu & Ordering System', 'Jl. Demo No. 1', '0812-3456-7890', 'CafeOrder-WiFi', 'cafepass123', 10, 5, 'IDR', 1);
