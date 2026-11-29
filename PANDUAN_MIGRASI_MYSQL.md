# 📖 Panduan Lengkap: Migrasi ke MySQL & Sistem Jaga-Jaga (Fallback)

Panduan ini disusun langkah demi langkah agar Anda dapat bermigrasi dari **Supabase** ke basis data lokal **MySQL (XAMPP / Laragon)** dengan aman, tanpa takut kehilangan data atau merusak proyek.

---

## 🛡️ Jaminan Keamanan: File Backup Sudah Siap!

Sebelum melakukan perubahan apa pun, sistem backup otomatis telah kami sediakan untuk Anda:

1. **Folder Backup Fisik**:
   Folder `backup_supabase/` di dalam proyek Anda menyimpan salinan lengkap dari:
   - Seluruh query Supabase (`lib/queries.ts` & `lib/supabase/`)
   - File konfigurasi `.env.local.supabase`
   - Semua skrip SQL Supabase (`schema.sql`, `seed.sql`, dll.)
   - Komponen halaman asli.
2. **Skrip Pemulihan 1-Klik (Restore)**:
   - Jika suatu saat Anda ingin kembali sepenuhnya ke Supabase, cukup **klik ganda (double-click)** file:
     `restore-supabase.bat` (atau jalankan `./restore-supabase.ps1`).
   - Semua kode Supabase akan dipulihkan 100% seperti semula.
3. **Git Snapshot**:
   Telah dibuatkan Git branch `backup-supabase` sebagai arsip permanen.

---

## 🗄️ Langkah 1: Buat & Impor Database di MySQL (XAMPP)

Aplikasi telah disiapkan file SQL khusus MySQL di folder `mysql/`:
- `mysql/schema.sql` (struktur tabel `menu_items`, `tables`, `orders`, `staff`)
- `mysql/seed.sql` (katalog menu kopi, denah meja, pesanan awal, & akun kasir/admin)

### Cara Otomatis (XAMPP Terinstal):
1. Buka **XAMPP Control Panel** dan klik tombol **Start** pada modul **MySQL**.
2. Di folder proyek, klik ganda file:
   `setup-mysql-xampp.bat`
3. Selesai! Basis data `senyap_kopi` langsung dibuat dan diisi otomatis.

### Cara Manual (Lewat phpMyAdmin):
1. Buka browser ke: [http://localhost/phpmyadmin](http://localhost/phpmyadmin)
2. Klik tab **SQL** (atau buat database baru bernama `senyap_kopi`).
3. Buka file `mysql/schema.sql`, salin seluruh isinya, tempelkan ke phpMyAdmin, lalu klik **Kirim / Go**.
4. Buka file `mysql/seed.sql`, salin seluruh isinya, tempelkan ke phpMyAdmin, lalu klik **Kirim / Go**.

---

## ⚙️ Langkah 2: Aktifkan Mode MySQL di `.env.local`

Buka file `.env.local` Anda di folder `senyap-kopi-next/.env.local`, lalu tambahkan baris berikut:

```env
# Aktifkan MySQL
DATABASE_PROVIDER="mysql"
NEXT_PUBLIC_DATABASE_PROVIDER="mysql"

# Konfigurasi Koneksi MySQL (Default XAMPP)
MYSQL_HOST="127.0.0.1"
MYSQL_PORT="3306"
MYSQL_USER="root"
MYSQL_PASSWORD=""
MYSQL_DATABASE="senyap_kopi"
```

*(Konfigurasi Supabase lama Anda tetap boleh dibiarkan di bawahnya sebagai cadangan)*.

---

## 🚀 Langkah 3: Uji Coba Proyek!

Jalankan server pengembangan:
```bash
npm run dev
```

1. **Halaman Pelanggan (`/`)**:
   - Menu kopi dan meja sekarang diambil langsung dari MySQL!
   - Coba buat pesanan dan pilih meja.
2. **Halaman Dapur (`/admin/pesanan`)**:
   - Buka di tab lain, pesanan masuk secara real-time.
3. **Login Staf & Kasir (`/staff/login`)**:
   Gunakan akun demo bawaan yang sudah di-seed di MySQL:
   - **Admin**: `admin@kopinyapa.com` | Password: `password123`
   - **Kasir**: `kasir@kopinyapa.com` | Password: `password123`
4. **Kelola Menu & Meja (`/admin/menu` & `/admin/meja`)**:
   - Tambah menu baru atau ubah status meja, data langsung tersimpan ke MySQL.

---

## 🔄 Bagaimana Jika Ingin Kembali ke Supabase?

Jika Anda merasa di MySQL kurang cocok atau ada kendala:

### Cara 1: Cukup Ganti Pengaturan (Paling Mudah)
Buka `.env.local`, lalu ubah:
```env
DATABASE_PROVIDER="supabase"
NEXT_PUBLIC_DATABASE_PROVIDER="supabase"
```
Simpan file, restart `npm run dev`, proyek Anda seketika kembali memakai Supabase!

### Cara 2: Restore Total
Klik ganda file `restore-supabase.bat`, seluruh file akan dikembalikan ke kondisi awal sebelum migrasi.
