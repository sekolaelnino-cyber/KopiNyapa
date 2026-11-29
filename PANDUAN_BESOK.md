# ☕ Panduan Menjalankan Projek Kopi Nyapa & phpMyAdmin (Untuk Besok)

Selamat beristirahat! Semua progres kode, migrasi ke **MySQL**, dan perbaikan antrean pesanan sudah tersimpan rapi dan aman.

---

## 🚀 Cara 1: Cara Paling Cepat (1-Klik Otomatis)
Besok saat laptop dinyalakan, Anda cukup:
1. Buka folder: `C:\Users\X13\Downloads\senyap-kopi-nextjs-supabase`
2. **Klik 2x** file: **`jalankan-projek.bat`**
3. Script otomatis akan:
   - Memastikan MySQL aktif
   - Membuka **phpMyAdmin** (`http://localhost/phpmyadmin`)
   - Membuka halaman **Pemesanan Pelanggan** (`http://localhost:3000`)
   - Membuka halaman **Kitchen Display** (`http://localhost:3000/admin/pesanan`)
   - Menjalankan server Next.js

---

## 🛠️ Cara 2: Cara Manual (Langkah demi Langkah)

### 1. Buka XAMPP Control Panel
- Buka aplikasi **XAMPP Control Panel** dari menu Windows.
- Pastikan modul **Apache** dan **MySQL** dalam status hijau (**Start**).

### 2. Buka phpMyAdmin
- Buka browser (Chrome / Edge / Firefox / Opera).
- *Catatan jika menggunakan Opera:* Pastikan fitur **VPN** di address bar dalam kondisi **OFF** agar `localhost` dapat diakses.
- Akses URL:
  👉 **`http://localhost/phpmyadmin`**
- Pilih database **`senyap_kopi`** -> tabel **`orders`** atau **`menu_items`**.

### 3. Jalankan Server Projek Next.js
- Buka terminal / command prompt di folder `senyap-kopi-next`:
  ```bash
  cd C:\Users\X13\Downloads\senyap-kopi-nextjs-supabase\senyap-kopi-next
  npm run dev
  ```
- Buka link aplikasi:
  - 📱 Halaman Tamu / Meja: **`http://localhost:3000`**
  - ☕ Kitchen Display (Dapur / Barista): **`http://localhost:3000/admin/pesanan`**
  - 💵 Kasir & POS: **`http://localhost:3000/kasir/pesanan`**

---

## 💬 Prompt untuk Asisten AI (Salin ini jika ingin melanjutkan besok)

Jika besok Anda membuka AI / Antigravity kembali dan ingin melanjutkan obrolan, Anda cukup kirimkan prompt ini:

> *"Halo, saya ingin melanjutkan projek Kopi Nyapa. Kemarin kita sudah berhasil memigrasikan database ke MySQL XAMPP dan memperbaiki sinkronisasi pesanan dapur/kasir. Saya sudah menyalakan XAMPP dan menjalankan npm run dev. Tolong bantu saya untuk [tuliskan fitur/keinginan Anda berikutnya di sini]."*

---

## 🛡️ Catatan Keamanan & Rollback
Jika suatu saat Anda ingin kembali ke Supabase, cadangan asli tersimpan di folder `backup_supabase/`. Anda cukup klik file `restore-supabase.bat`.
Semuanya sudah aman dan siap dipakai kapan saja!
