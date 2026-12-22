-- ============================================================
-- Monflow - seed.sql
-- Data contoh untuk demo dan pengujian.
-- Jalankan SETELAH schema.sql, pada database yang masih kosong.
--
-- Akun demo:
--   email    : demo@monflow.test
--   password : password123
--
-- Saldo setiap dompet sudah dihitung dari transaksi di bawah,
-- sama seperti cara api.php memperbarui saldo.
-- ============================================================

USE monflowdb;

-- 1. Pengguna demo (password di-hash dengan password_hash() PHP)
INSERT INTO users (id, name, email, password) VALUES
(1, 'Demo User', 'demo@monflow.test', '$2y$10$zxGspIUlQY/ZFmrYnljrg.hdcbhRbe8xxSrPG0DKAskBROILEAxca');

-- 2. Dompet (saldo = total pemasukan - total pengeluaran dompet itu)
INSERT INTO wallets (id, user_id, name, type, balance) VALUES
(1, 1, 'Uang Tunai',    'tunai',    343000.00),
(2, 1, 'Rekening Bank', 'bank',     14300000.00),
(3, 1, 'E-Wallet',      'e-wallet', 95000.00);

-- 3. Kategori
INSERT INTO categories (id, user_id, name, type, color) VALUES
(1, 1, 'Uang Saku',    'income',  '#059669'),
(2, 1, 'Gaji',         'income',  '#3B5BDB'),
(3, 1, 'Makan',        'expense', '#E11D48'),
(4, 1, 'Transportasi', 'expense', '#F59E0B'),
(5, 1, 'Hiburan',      'expense', '#8B5CF6'),
(6, 1, 'Tagihan',      'expense', '#0EA5E9');

-- 4. Transaksi (Oktober - Desember 2026)
INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, description, receipt_image, transaction_date) VALUES
(1, 2, 2, 'income',  5000000.00, 'Gaji Oktober',         NULL, '2026-10-25'),
(1, 1, 1, 'income',   500000.00, 'Uang saku bulanan',    NULL, '2026-10-26'),
(1, 3, 1, 'income',   200000.00, 'Top up e-wallet',      NULL, '2026-10-26'),
(1, 1, 3, 'expense',   45000.00, 'Makan siang',          NULL, '2026-10-27'),
(1, 3, 4, 'expense',   20000.00, 'Ojek online',          NULL, '2026-10-28'),
(1, 2, 6, 'expense',  350000.00, 'Listrik dan internet', NULL, '2026-11-02'),
(1, 1, 3, 'expense',   60000.00, 'Makan malam',          NULL, '2026-11-05'),
(1, 3, 5, 'expense',   85000.00, 'Tiket bioskop',        NULL, '2026-11-12'),
(1, 2, 2, 'income',  5000000.00, 'Gaji November',        NULL, '2026-11-25'),
(1, 2, 6, 'expense',  350000.00, 'Listrik dan internet', NULL, '2026-12-02'),
(1, 1, 3, 'expense',   52000.00, 'Makan siang',          NULL, '2026-12-03'),
(1, 2, 2, 'income',  5000000.00, 'Gaji Desember',        NULL, '2026-12-20');
