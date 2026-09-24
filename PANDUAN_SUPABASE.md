# 📖 Panduan Lengkap: Menghubungkan Basis Data Kopi Nyapa ke Supabase

Panduan ini disusun langkah demi langkah untuk membantu Anda menghubungkan aplikasi **Kopi Nyapa** ke basis data cloud **Supabase**, mengaktifkan sinkronisasi *real-time* (WebSocket), dan menjalankan operasi CRUD (Tambah/Edit/Hapus Menu, Pemesanan Pelanggan, Kasir, dan Dapur).

---

## 🚀 Langkah 1: Buat Proyek Baru di Supabase

1. Buka situs [https://supabase.com](https://supabase.com) dan klik **Start your project** (atau masuk dengan akun GitHub Anda).
2. Di halaman dasbor, klik **New Project**.
3. Isi formulir pembuatan proyek:
   - **Name**: `kopi-nyapa` (atau nama pilihan Anda).
   - **Database Password**: Buat kata sandi yang kuat (catat kata sandi ini).
   - **Region**: Pilih yang terdekat dengan Indonesia (misalnya: `Singapore (ap-southeast-1)`).
   - **Pricing Plan**: Pilih `Free Plan`.
4. Klik **Create new project** dan tunggu sekitar 1–2 menit hingga penyediaan basis data selesai.

---

## 🔑 Langkah 2: Salin Kredensial URL & Anon Key

1. Setelah proyek selesai dibuat, klik menu **Project Settings** (ikon gerigi ⚙️ di bilah navigasi kiri bawah).
2. Pilih submenu **Data API** (atau **API** di bawah *Configuration*).
3. Di bagian **Project API Keys**, Anda akan melihat dua nilai penting:
   - **Project URL**: Formatnya seperti `https://xxxxxxxxxxxxxxxxxxxx.supabase.co`.
   - **anon / public key**: String panjang yang diawali `eyJhbGciOi...` atau `sb_publishable_...`.
4. Salin kedua nilai tersebut.

---

## 💻 Langkah 3: Masukkan Kredensial ke `.env.local`

1. Buka berkas `.env.local` di dalam folder proyek Anda:
   `senyap-kopi-next/.env.local`
2. Tempelkan (*paste*) nilai URL dan Anon Key seperti contoh berikut:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://proyek-anda.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="kunci-anon-publik-proyek-anda"
```

3. Simpan berkas (`Ctrl + S`).

---

## 🗄️ Langkah 4: Jalankan Skrip Tabel & Data Awal (SQL Editor)

1. Di dasbor Supabase Anda, klik ikon **SQL Editor** (`>_` di bilah samping kiri).
2. Klik tombol **+ New query** (Query baru).
3. Buka berkas [supabase/schema.sql](file:///c:/Users/X13/Downloads/senyap-kopi-nextjs-supabase/senyap-kopi-next/supabase/schema.sql), salin seluruh isinya, lalu tempelkan (*paste*) ke dalam SQL Editor Supabase.
4. Klik tombol hijau **Run** (atau tekan `Ctrl + Enter`).
   > *Pesan "Success. No rows returned" akan muncul menandakan tabel `menu_items`, `tables`, dan `orders` beserta kebijakan keamanannya berhasil dibuat.*
5. Buat tab query baru lagi (**+ New query**), buka berkas [supabase/seed.sql](file:///c:/Users/X13/Downloads/senyap-kopi-nextjs-supabase/senyap-kopi-next/supabase/seed.sql), salin seluruh isinya, lalu tempelkan dan klik **Run**.
   > *Data menu kopi otentik, meja kedai, dan pesanan demo awal berhasil dimasukkan.*

---

## ⚡ Langkah 5: Pastikan Realtime Aktif

Skrip `schema.sql` sudah otomatis mengaktifkan fitur Realtime. Untuk memastikan:
1. Di bilah samping kiri Supabase, klik **Database** ➔ **Replication** (atau **Publications**).
2. Pastikan publikasi `supabase_realtime` memiliki 3 tabel terpilih:
   - `orders`
   - `menu_items`
   - `tables`
3. Jika belum tercentang, cukup klik *Source* dan aktifkan sakelar centang untuk ketiga tabel tersebut.

---

## 🎯 Langkah 6: Uji Coba Lintas Halaman!

Setelah langkah di atas selesai, buka browser Anda di `http://localhost:3001`:

1. **Tambah Menu Baru**:
   - Buka `/admin/menu` ➔ klik **+ Tambah Menu Baru**.
   - Masukkan nama hidangan, harga, dan klik Simpan.
   - Buka halaman pelanggan `/` di tab lain ➔ Menu baru langsung muncul di katalog!
2. **Pemesanan Pelanggan**:
   - Di halaman pelanggan `/`, pesan menu dan selesaikan pesanan.
   - Buka `/admin/pesanan` (Dapur) ➔ Pesanan baru langsung muncul di kolom **Diterima**!
3. **Update Status Seduh**:
   - Di `/admin/pesanan`, klik **Mulai Seduh**.
   - Di ponsel/layar pelanggan, status stepper langsung bergerak ke **Diseduh** secara otomatis (*real-time*) tanpa perlu reload!
4. **Kasir**:
   - Buka `/admin/kasir` untuk melihat pesanan yang menunggu pembayaran kasir dan mengonfirmasinya menjadi Lunas.
