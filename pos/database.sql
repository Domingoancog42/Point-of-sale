-- Milk Tea Shop POS System Database
CREATE DATABASE IF NOT EXISTS milk_tea_pos;
USE milk_tea_pos;

-- Users table for admin and cashier management
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'cashier') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table for milk tea items
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders table for sales transactions
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(20) UNIQUE NOT NULL,
    cashier_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'digital') NOT NULL,
    status ENUM('completed', 'cancelled') DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cashier_id) REFERENCES users(id)
);

-- Order items table for individual items in each order
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Insert default admin user
INSERT INTO users (username, password, full_name, role) VALUES 
('admin', '$2y$10$IzN8uOeZJZ.ADBwXtT32QuFgKnCHlJtGZN2KukoFSSlx.1u1vEf2S', 'Administrator', 'admin');

-- Insert sample milk tea products
INSERT INTO products (name, description, price, category) VALUES 
('Classic Milk Tea', 'Traditional milk tea with chewy tapioca pearls', 120.00, 'Classic'),
('Taro Milk Tea', 'Creamy taro flavored milk tea with pearls', 135.00, 'Flavored'),
('Matcha Latte', 'Premium matcha powder with steamed milk', 150.00, 'Premium'),
('Brown Sugar Boba', 'Brown sugar syrup with fresh milk and boba', 140.00, 'Specialty'),
('Chocolate Milk Tea', 'Rich chocolate flavor with milk tea base', 130.00, 'Flavored'),
('Strawberry Milk Tea', 'Fresh strawberry flavor with milk tea', 135.00, 'Fruity'),
('Thai Milk Tea', 'Authentic Thai style milk tea', 145.00, 'International'),
('Oreo Milk Tea', 'Crushed Oreo cookies with milk tea', 155.00, 'Specialty'),
('Honey Milk Tea', 'Natural honey sweetness with milk tea', 125.00, 'Natural'),
('Coffee Milk Tea', 'Coffee and tea blend with milk', 140.00, 'Coffee Blend');

-- Insert sample cashier user
INSERT INTO users (username, password, full_name, role) VALUES 
('cashier1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier One', 'cashier');
