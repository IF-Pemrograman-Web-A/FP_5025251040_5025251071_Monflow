# Monflow • Financial Tracker

**Monflow** adalah aplikasi web pencatat keuangan pribadi. Dengan satu akun, pengguna dapat mengelola banyak dompet (tunai, bank, dan e-wallet), mengelompokkan transaksi ke dalam kategori berwarna, melampirkan foto struk, serta melihat ringkasan keuangannya lewat kartu angka dan grafik.

Aplikasi ini juga berupa **PWA** (Progressive Web App): dapat dipasang seperti aplikasi, dan transaksi baru tetap bisa dicatat saat perangkat sedang offline lalu disinkronkan otomatis ketika internet kembali.

> Proyek Final Project Pemrograman Web — **Kelompok 17**

🔗 **Website:** https://monflow.infy.click  
🎥 **Video Demo:** [Demo Final Project](https://drive.google.com/drive/folders/1XXVEaO6YXqudZEQyK8YnpZ2Sio8FxjA6)

---

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Desain Database (ERD)](#desain-database-erd)
- [Dokumentasi Endpoint API](#dokumentasi-endpoint-api)
- [AI-LOG](#ai-log)
- [Anggota Kelompok](#anggota-kelompok)

---

## Fitur

- **Autentikasi**: daftar akun, login, dan logout berbasis sesi PHP. Akun baru otomatis mendapat 3 dompet bawaan (Uang Tunai, Rekening Bank, E-Wallet) dan 2 kategori dasar (Uang Saku, Makan).
- **Dashboard**: kartu sambutan, ringkasan dompet, kartu angka (Total Saldo, Total Pemasukan, Total Pengeluaran), grafik donat pengeluaran per kategori, grafik batang arus kas per bulan, dan tabel riwayat transaksi.
- **Kelola Dompet**: tambah, ubah, dan hapus dompet dengan tipe `tunai`, `bank`, atau `e-wallet`.
- **Kelola Kategori**: tambah, ubah, dan hapus kategori pemasukan atau pengeluaran dengan warna badge pilihan sendiri.
- **Catat Transaksi**: tambah, ubah, dan hapus transaksi. Saldo dompet otomatis bertambah atau berkurang, dan dikembalikan saat transaksi dihapus.
- **Foto Struk**: unggah bukti transaksi (JPG, PNG, atau WEBP, maksimal 2 MB) dan lihat kembali lewat tombol *Lihat Struk*.
- **PWA**: dapat dipasang di komputer maupun HP.
- **Mode Offline**: transaksi baru disimpan di IndexedDB saat offline dan disinkronkan saat kembali online.
- **Responsif**: sidebar berubah menjadi bilah atas di layar kecil, kartu dan tabel menyesuaikan lebar layar.
- **Aksesibilitas dasar**: label form, `aria-label` pada ikon, dan tombol **Esc** untuk menutup dialog.

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | React 18 (UMD) dan Babel Standalone untuk JSX |
| Styling | Tailwind CSS (CDN), font Plus Jakarta Sans |
| Grafik | Chart.js |
| Penyimpanan offline | IndexedDB, Service Worker, Web App Manifest |
| Backend | PHP (PDO) |
| Database | MySQL / MariaDB |
| Hosting | InfinityFree |

## Desain Database (ERD)

Database bernama `monflowdb` dan terdiri atas 4 tabel. Setiap data milik satu pengguna (`user_id`), dan seluruh relasi memakai `ON DELETE CASCADE`: bila pengguna, dompet, atau kategori dihapus, data yang bergantung padanya ikut terhapus.

```mermaid
erDiagram
    USERS ||--o{ WALLETS : "memiliki"
    USERS ||--o{ CATEGORIES : "memiliki"
    USERS ||--o{ TRANSACTIONS : "mencatat"
    WALLETS ||--o{ TRANSACTIONS : "dipakai pada"
    CATEGORIES ||--o{ TRANSACTIONS : "mengelompokkan"

    USERS {
        INT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        TIMESTAMP created_at
    }
    WALLETS {
        INT id PK
        INT user_id FK
        VARCHAR name
        ENUM type "tunai, bank, e-wallet"
        DECIMAL balance
    }
    CATEGORIES {
        INT id PK
        INT user_id FK
        VARCHAR name
        ENUM type "income, expense"
        VARCHAR color
    }
    TRANSACTIONS {
        INT id PK
        INT user_id FK
        INT wallet_id FK
        INT category_id FK
        ENUM type "income, expense"
        DECIMAL amount
        VARCHAR description
        VARCHAR receipt_image
        DATE transaction_date
        TIMESTAMP created_at
    }
```

## Dokumentasi Endpoint API

Seluruh endpoint berada di satu berkas, `api.php`, dan dipilih lewat parameter `resource`:

```
https://monflow.infy.click/api.php?resource=<nama>&action=<aksi>&id=<id>
```

**Aturan umum**

- Respons berformat JSON: `{"status": "success", ...}` atau `{"status": "error", "message": "..."}`.
- Semua resource selain `auth` **wajib login**. Tanpa sesi yang valid, server membalas `401 Unauthorized`.
- Data selalu dibatasi pada pengguna yang sedang login (`user_id` dari sesi), sehingga pengguna tidak dapat melihat data pengguna lain.
- Sesi dikelola dengan cookie sesi PHP.

### 1. Autentikasi (`resource=auth`)

| Metode | Endpoint | Body | Keterangan |
|---|---|---|---|
| `POST` | `api.php?resource=auth&action=register` | JSON: `name`, `email`, `password` | Mendaftar, membuat dompet dan kategori bawaan, lalu otomatis login. Respons `201`. |
| `POST` | `api.php?resource=auth&action=login` | JSON: `email`, `password` | Login dan mengembalikan data `user` |
| `GET` | `api.php?resource=auth&action=logout` | — | Menghapus sesi |
| `GET` | `api.php?resource=auth&action=me` | — | Memeriksa sesi. Mengembalikan `authenticated` (true atau false) dan `user`. |

Contoh body `register`:

```json
{ "name": "George", "email": "george@monflow.com", "password": "rahasia123" }
```

Aturan validasi: nama wajib diisi, email harus valid, password minimal 6 karakter. Email yang sudah terdaftar membalas `409`.

### 2. Dompet (`resource=wallets`)

| Metode | Endpoint | Body | Keterangan |
|---|---|---|---|
| `GET` | `api.php?resource=wallets` | — | Daftar seluruh dompet milik pengguna |
| `GET` | `api.php?resource=wallets&id={id}` | — | Detail satu dompet (`404` bila tidak ditemukan) |
| `POST` | `api.php?resource=wallets` | JSON: `name`, `type`, `balance` | Menambah dompet. Respons `201` beserta `id`. |
| `PUT` / `PATCH` | `api.php?resource=wallets&id={id}` | JSON: `name`, `type`, `balance` | Mengubah dompet |
| `DELETE` | `api.php?resource=wallets&id={id}` | — | Menghapus dompet beserta transaksinya |

`type` yang valid: `tunai`, `bank`, `e-wallet`.

### 3. Kategori (`resource=categories`)

| Metode | Endpoint | Body | Keterangan |
|---|---|---|---|
| `GET` | `api.php?resource=categories` | — | Daftar kategori, diurutkan menurut jenis lalu nama |
| `POST` | `api.php?resource=categories` | JSON: `name`, `type`, `color` | Menambah kategori. Respons `201` beserta `id`. |
| `PUT` / `PATCH` | `api.php?resource=categories&id={id}` | JSON: `name`, `type`, `color` | Mengubah kategori |
| `DELETE` | `api.php?resource=categories&id={id}` | — | Menghapus kategori beserta transaksinya |

`type` yang valid: `income`, `expense`. `color` berupa kode heksadesimal, misalnya `#059669`.

### 4. Transaksi (`resource=transactions`)

| Metode | Endpoint | Body | Keterangan |
|---|---|---|---|
| `GET` | `api.php?resource=transactions` | — | Daftar transaksi (berisi `wallet_name`, `category_name`, dan `category_color`), terbaru di atas |
| `POST` | `api.php?resource=transactions` | `multipart/form-data` | Menambah transaksi. Respons `201` beserta `id`. |
| `POST` | `api.php?resource=transactions&id={id}` | `multipart/form-data` + `_method=PUT` | Mengubah transaksi |
| `DELETE` | `api.php?resource=transactions&id={id}` | — | Menghapus transaksi dan foto struknya |

Parameter query opsional untuk `GET`:

| Parameter | Keterangan |
|---|---|
| `wallet_id` | Filter berdasarkan dompet |
| `start_date` | Tanggal mulai (`YYYY-MM-DD`) |
| `end_date` | Tanggal akhir (`YYYY-MM-DD`) |
| `search` | Cari pada keterangan atau nama kategori |

Field `multipart/form-data` untuk `POST`:

| Field | Wajib | Keterangan |
|---|---|---|
| `type` | Ya | `income` atau `expense` |
| `wallet_id` | Ya | ID dompet |
| `category_id` | Ya | ID kategori |
| `amount` | Ya | Nominal, harus lebih dari 0 |
| `transaction_date` | Tidak | `YYYY-MM-DD` (bawaan hari ini) |
| `description` | Tidak | Keterangan |
| `receipt_image` | Tidak | Berkas JPG, PNG, atau WEBP, maksimal 2 MB |
| `_method` | Hanya saat ubah | Isi dengan `PUT` |

Perilaku saldo: transaksi `income` menambah saldo dompet, dan `expense` menguranginya. Saat transaksi diubah atau dihapus, dampak transaksi lama dibatalkan dulu. Proses ini berjalan dalam satu transaksi database (*commit* dan *rollback*).

### 5. Ringkasan (`resource=summary`)

| Metode | Endpoint | Keterangan |
|---|---|---|
| `GET` | `api.php?resource=summary` | Data kartu angka dan grafik |

Parameter opsional: `wallet_id`, `start_date`, `end_date` (sama seperti pada transaksi).

Contoh respons:

```json
{
  "status": "success",
  "cards": {
    "total_balance": 5570000,
    "total_income": 8000000,
    "total_expense": 2430000,
    "remaining_balance": 5570000
  },
  "by_category": [
    { "name": "Sewa", "color": "#14B8A6", "total": "1000000.00" }
  ],
  "by_month": [
    { "month": "2026-11", "income": "3000000.00", "expense": "1650000.00" }
  ]
}
```

## Anggota Kelompok

**Kelompok 17 — Pemrograman Web**

| No | Nama | NRP | Peran |
|---|---|---|---|
| 1 | Nurmaida Intan Permadani | 5025251040 | Frontend |
| 2 | Nasywa Zhafirah  | 5025251071 | Backend |

## AI-LOG

### Anggota 1 (akun GitHub: NurmaidaIntan)
- Prompt: rencanakan pengerjaan financial tracker step by step untuk role frontend dengan kriteria website yang sudah ditentukan
- Bagian yang dipakai: index.html, style.css, script.js, menu-bar.jsx, content.jsx, sw.js, modals.jsx, manifest.json
- [Link Conversation](https://claude.ai/share/9a1a2b5f-8eba-466e-8d31-258c1e938a74)

### Anggota 2 (akun GitHub: nasywazhaf)
- Prompt:
  - buatkan kode untuk website financial tracker sesuai dengan ketentuan topik dan referensi design website, serta struktur kode seperti berikut (seperti tugas website todo list)
  - berikan ide untuk nama website 
- Bagian yang dipakai:
  - index.php, script.js, menu-bar.jsx, content.jsx, style.css, manifest.json, sw.js (dipelajari kembali oleh `Anggota 1` sebagai Frontend)
  - api.php, config.php, env_loader.php, data.sql, .env.example (dipelajari oleh `Anggota 2` sebagai Backend)
  - ide nama website "Finflow" yang menjadi referensi untuk nama website ini 
---

2026 Kelompok 17 — Monflow • Financial Tracker
