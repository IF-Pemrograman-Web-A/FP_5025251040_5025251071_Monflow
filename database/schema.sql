-- ============================================================
-- Monflow - schema.sql
-- Membuat database dan struktur tabel (tanpa data).
-- Jalankan lebih dulu, lalu (opsional) seed.sql.
-- ============================================================

CREATE DATABASE IF NOT EXISTS monflowdb
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE monflowdb;

-- Urutan DROP mengikuti ketergantungan foreign key (anak dulu).
-- Hapus tanda komentar jika ingin membuat ulang dari nol (SEMUA DATA HILANG).
-- DROP TABLE IF EXISTS transactions;
-- DROP TABLE IF EXISTS categories;
-- DROP TABLE IF EXISTS wallets;
-- DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,              -- hash dari password_hash(), bukan teks asli
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('tunai', 'bank', 'e-wallet') NOT NULL DEFAULT 'tunai',
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('income', 'expense') NOT NULL DEFAULT 'expense',
    color VARCHAR(20) DEFAULT '#3B5BDB',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    wallet_id INT NOT NULL,
    category_id INT NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    description VARCHAR(255),
    receipt_image VARCHAR(255) NULL,             -- path relatif, mis. uploads/struk_1_xxx.jpg
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
