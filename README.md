# Monflow • Financial Tracker

**Monflow** adalah aplikasi web pencatat keuangan pribadi. Dengan satu akun, pengguna dapat mengelola banyak dompet (tunai, bank, dan e-wallet), mengelompokkan transaksi ke dalam kategori berwarna, melampirkan foto struk, serta melihat ringkasan keuangannya lewat kartu angka dan grafik.

Aplikasi ini juga berupa **PWA** (Progressive Web App): dapat dipasang seperti aplikasi, dan transaksi baru tetap bisa dicatat saat perangkat sedang offline lalu disinkronkan otomatis ketika internet kembali.

> Proyek Final Project Pemrograman Web — **Kelompok 17**

🔗 **Demo:** https://monflow.infy.click

---

## Daftar Isi

- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Cara Menjalankan](#cara-menjalankan)
- [Cara Menggunakan](#cara-menggunakan)
- [Desain Database (ERD)](#desain-database-erd)
- [Dokumentasi Endpoint API](#dokumentasi-endpoint-api)
- [PWA dan Mode Offline](#pwa-dan-mode-offline)
- [Keamanan](#keamanan)
- [Keterbatasan](#keterbatasan)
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

Semua pustaka frontend dimuat lewat CDN, sehingga tidak diperlukan `npm install` atau proses build.

## Struktur Folder

```
monflow/
├── docs/                 # Dokumentasi (ERD, tangkapan layar)
│   ├── 01_asistensi.jpeg
│   └── 02_asistensi2.jpeg
│   └── 03_erd.png
├── src/
│   ├── index.html        # Kerangka halaman, konfigurasi Tailwind, dan pemuat skrip
│   ├── style.css         # Warna dasar, scrollbar, dan focus
│   ├── menu-bar.jsx      # Komponen SidebarNav dan TopHeader
│   ├── content.jsx       # Komponen Dashboard, Kelola Dompet, dan Kelola Kategori
│   ├── modals.jsx        # Modal transaksi, dompet, kategori, struk, dan konfirmasi
│   ├── script.js         # Komponen App: state, login, logika data, dan offline
│   ├── sw.js             # Service Worker
│   ├── manifest.json     # Manifest PWA
│   ├── icons/            # Ikon aplikasi
│   ├── api.php           # Endpoint REST API
│   ├── config.php        # Koneksi database dan sesi
│   ├── env_loader.php    # Pembaca berkas .env
│   ├── .env.example      # Contoh konfigurasi (salin menjadi .env)
│   ├── data.sql          # Skema database
│   └── uploads/          # Penyimpanan foto struk
└── README.md
```

## Cara Menjalankan

### Prasyarat

- PHP 8 atau lebih baru dengan ekstensi `pdo_mysql` aktif
- MySQL atau MariaDB
- [Laragon](https://laragon.org) (paling mudah, sudah memuat PHP, MySQL, dan terminal bawaan)
- Browser modern (Chrome, Edge, atau Firefox)
- Koneksi internet saat pertama kali membuka aplikasi (untuk memuat pustaka CDN)

### Langkah

1. **Salin repositori**
   ```bash
   git clone <url-repositori>
   cd monflow
   ```

2. **Nyalakan Laragon**: buka aplikasi Laragon lalu klik **Start All** (cukup MySQL yang harus berjalan).

3. **Buat database dan impor skema.** Klik tombol **Terminal** di Laragon, masuk ke folder `src`, lalu jalankan:
   ```bash
   mysql -u root -e "CREATE DATABASE monflowdb CHARACTER SET utf8mb4"
   mysql -u root monflowdb < data.sql
   ```
   Cara lain lewat antarmuka grafis: klik tombol **Database** di Laragon (HeidiSQL), buat database baru bernama `monflowdb`, lalu impor `data.sql` lewat menu *File → Run SQL file*. Kalau Anda memakai phpMyAdmin (dapat ditambahkan lewat *Menu → Tools → Quick add*), buka tab **Import**.

4. **Atur konfigurasi**
   ```bash
   cd src
   copy .env.example .env      # Windows
   # cp .env.example .env      # macOS / Linux
   ```
   Isi bawaan `.env` (sesuai Laragon, pengguna `root` tanpa kata sandi):
   ```
   DB_HOST=localhost
   DB_NAME=monflowdb
   DB_USER=root
   DB_PASS=
   ```

5. **Jalankan server** dari dalam folder `src`, memakai Terminal Laragon (PHP sudah tersedia di terminal itu):
   ```bash
   php -S localhost:8000
   ```

6. **Buka** `http://localhost:8000` di browser.

Alternatif: letakkan folder proyek di dalam `C:\laragon\www\`, lalu buka lewat alamat otomatis Laragon, misalnya `http://monflow.test/src/` atau `http://localhost/monflow/src/`.

### Memeriksa backend

Buka `http://localhost:8000/api.php?resource=auth&action=me`. Hasil yang benar:

```json
{"status":"success","authenticated":false}
```

### Pemecahan masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `Koneksi database gagal. Periksa file .env Anda.` | MySQL belum berjalan, nama database tidak sesuai dengan `DB_NAME`, atau berkas `.env` belum dibuat |
| `could not find driver` | Aktifkan `extension=pdo_mysql` di `php.ini` (di Laragon: klik kanan ikon Laragon → *PHP* → *php.ini*), lalu jalankan ulang server |
| `'php' is not recognized` | Jalankan perintah dari **Terminal Laragon**, bukan dari Command Prompt atau PowerShell biasa |
| MySQL tidak mau menyala | Port 3306 dipakai program lain (misalnya MySQL atau XAMPP yang masih aktif). Matikan dulu, atau ganti port di *Menu → MySQL → my.ini*. |
| Halaman kosong | Buka Console browser (F12) dan periksa pesan galat. Pastikan koneksi internet aktif untuk memuat CDN. |
| Berkas `.php` tampil sebagai teks | Server yang berjalan bukan PHP (misalnya `python -m http.server`) |
| Perubahan kode tidak tampil | Lakukan hard refresh (Ctrl+Shift+R), atau di DevTools → Application → Service Workers pilih *Unregister* |

## Cara Menggunakan

1. Klik **Daftar**, isi username, email, dan password (minimal 6 karakter), lalu masuk.
2. Buka **Kelola Dompet** untuk menambah dompet dan mengatur saldo awal.
3. Buka **Kelola Kategori** untuk menambah kategori beserta warnanya.
4. Di **Dashboard**, klik **+ Catat Baru**, pilih jenis (pemasukan atau pengeluaran), dompet, kategori, nominal, dan keterangan. Foto struk bersifat opsional.
5. Pantau saldo, pemasukan, pengeluaran, dan grafik pada Dashboard. Gunakan tombol **Edit** atau **Hapus** pada tabel riwayat untuk mengubah transaksi.

## Desain Database (ERD)

Database bernama `monflowdb` dan terdiri atas 4 tabel. Setiap data milik satu pengguna (`user_id`), dan seluruh relasi memakai `ON DELETE CASCADE`: bila pengguna, dompet, atau kategori dihapus, data yang bergantung padanya ikut terhapus.

![ERD Monflow](docs/03_erd.png)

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

### Kamus data

**users**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INT, PK, auto increment | Identitas pengguna |
| `name` | VARCHAR(100) | Nama pengguna |
| `email` | VARCHAR(150), unik | Email untuk login |
| `password` | VARCHAR(255) | Kata sandi yang sudah di-hash (`password_hash`) |
| `created_at` | TIMESTAMP | Waktu pendaftaran |

**wallets**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INT, PK | Identitas dompet |
| `user_id` | INT, FK → users | Pemilik dompet |
| `name` | VARCHAR(100) | Nama dompet |
| `type` | ENUM | `tunai`, `bank`, atau `e-wallet` (bawaan `tunai`) |
| `balance` | DECIMAL(15,2) | Saldo saat ini |

**categories**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INT, PK | Identitas kategori |
| `user_id` | INT, FK → users | Pemilik kategori |
| `name` | VARCHAR(100) | Nama kategori |
| `type` | ENUM | `income` atau `expense` (bawaan `expense`) |
| `color` | VARCHAR(20) | Kode warna badge (bawaan `#3B5BDB`) |

**transactions**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | INT, PK | Identitas transaksi |
| `user_id` | INT, FK → users | Pemilik transaksi |
| `wallet_id` | INT, FK → wallets | Dompet yang dipakai |
| `category_id` | INT, FK → categories | Kategori transaksi |
| `type` | ENUM | `income` atau `expense` |
| `amount` | DECIMAL(15,2) | Nominal |
| `description` | VARCHAR(255) | Keterangan (opsional) |
| `receipt_image` | VARCHAR(255), null | Lokasi foto struk, misalnya `uploads/struk_1_xxx.jpg` |
| `transaction_date` | DATE | Tanggal transaksi |
| `created_at` | TIMESTAMP | Waktu data dibuat |

## Dokumentasi Endpoint API

Seluruh endpoint berada di satu berkas, `api.php`, dan dipilih lewat parameter `resource`:

```
{BASE_URL}/api.php?resource=<nama>&action=<aksi>&id=<id>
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

### Kode status

| Kode | Arti |
|---|---|
| `200` | Berhasil |
| `201` | Data berhasil dibuat |
| `400` | Permintaan tidak valid (data kurang, format salah, atau berkas tidak sesuai) |
| `401` | Belum login atau kredensial salah |
| `404` | Data tidak ditemukan |
| `405` | Metode HTTP tidak diizinkan |
| `409` | Email sudah terdaftar |
| `500` | Galat server atau database |

## PWA dan Mode Offline

- **Dapat dipasang**: pada Chrome atau Edge muncul ikon pasang di ujung kanan address bar. Di Android gunakan menu ⋮ → *Install app*, dan di iPhone gunakan *Bagikan* → *Add to Home Screen*. PWA hanya dapat dipasang dari `localhost` atau alamat **HTTPS**.
- **Service Worker (`sw.js`)**: memakai strategi *jaringan dulu, cache sebagai cadangan*. Saat online, berkas selalu versi terbaru dan salinannya disimpan. Saat offline, berkas diambil dari cache. Permintaan ke `api.php` tidak pernah di-cache.
- **Transaksi offline**: saat tidak ada koneksi, transaksi baru disimpan di **IndexedDB** (`monflow_db` → `pending_transactions`) dan sebuah banner kuning ditampilkan. Begitu koneksi kembali, data disinkronkan otomatis. Bila halaman dibuka kembali dalam keadaan online dan masih ada antrean, tombol **Sinkronkan** pada banner dapat dipakai.

## Keamanan

- Kata sandi disimpan dalam bentuk hash (`password_hash` / `password_verify`).
- Semua kueri SQL memakai *prepared statement* PDO.
- Setiap data dibatasi oleh `user_id` dari sesi, sehingga data antarpengguna terisolasi.
- Unggahan struk divalidasi: ukuran maksimal 2 MB, dan tipe MIME dicek di sisi server (JPG, PNG, WEBP). Nama berkas dibuat ulang secara acak.
- Berkas `.env` dan isi `uploads/` dikecualikan dari Git lewat `.gitignore`.

## Keterbatasan

- Mode offline hanya berlaku untuk **transaksi baru**. Mengubah, menghapus, dan melampirkan foto struk membutuhkan koneksi internet.
- React, Tailwind CSS, Babel, dan Chart.js dimuat dari CDN, sehingga kunjungan pertama membutuhkan internet. Babel di browser cocok untuk proyek pembelajaran, tetapi untuk produksi sebaiknya dikompilasi lebih dulu.
- Server bawaan `php -S` hanya untuk pengembangan, bukan untuk produksi.
- Header CORS pada `api.php` saat ini `Access-Control-Allow-Origin: *`. Batasi ke domain aplikasi bila diterapkan di produksi.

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

### Anggota 2 (akun GitHub: ...)
- Prompt:
- Bagian yang dipakai: 
- [Link Conversation](https://claude.ai/share/9a1a2b5f-8eba-466e-8d31-258c1e938a74)
---

2026 Kelompok 17 — Monflow • Financial Tracker
