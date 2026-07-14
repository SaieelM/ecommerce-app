-- E-commerce demo schema
CREATE DATABASE IF NOT EXISTS ecommerce;
USE ecommerce;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category_id INT,
  image_url VARCHAR(500),
  stock INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS carts (
  id VARCHAR(64) PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id VARCHAR(64) NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  UNIQUE KEY unique_cart_product (cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  cart_id VARCHAR(64) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(50),
  status VARCHAR(30) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Seed categories
INSERT INTO categories (name) VALUES
  ('Workspace'), ('Kitchen'), ('Outdoors'), ('Audio')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Seed products
INSERT INTO products (name, description, price, category_id, image_url, stock) VALUES
('Oakhaven Desk Lamp', 'Warm-dimming brass lamp with a walnut base, built for long work sessions.', 68.00, 1, 'https://images.unsplash.com/photo-1543198126-a4d3a72dd2c5?w=600', 40),
('Fieldnote Notebook Set', 'Set of three stitched notebooks with a dot-grid interior.', 22.00, 1, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600', 120),
('Cast Iron Skillet 10in', 'Pre-seasoned skillet that goes from stovetop to oven.', 39.50, 2, 'https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=600', 65),
('Slow Pour Kettle', 'Gooseneck kettle with precision temperature dial.', 54.00, 2, 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600', 30),
('Trailhead Backpack 28L', 'Weatherproof daypack with a padded laptop sleeve.', 89.00, 3, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', 50),
('Camp Enamel Mug Set', 'Set of four enamel mugs for the trail or the porch.', 24.00, 3, 'https://images.unsplash.com/photo-1517705008128-361805f42e86?w=600', 90),
('Driftwood Bluetooth Speaker', 'Compact speaker with 14-hour battery and driftwood grain finish.', 74.00, 4, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', 45),
('Studio Over-Ear Headphones', 'Closed-back headphones tuned for detail and long listening.', 129.00, 4, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', 25)
ON DUPLICATE KEY UPDATE name = VALUES(name);
