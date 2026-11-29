@echo off
echo ========================================================
echo       SETUP BASIS DATA MYSQL (XAMPP) KOPI NYAPA
echo ========================================================
echo.
echo Pastikan MySQL di XAMPP Control Panel sudah berstatus START (Hijau)!
echo.

set MYSQL_BIN=C:\xampp\mysql\bin\mysql.exe

if not exist "%MYSQL_BIN%" (
    echo [ERROR] MySQL XAMPP tidak ditemukan di C:\xampp\mysql\bin\mysql.exe
    echo Jika Anda memakai path lain atau Laragon, impor file mysql\schema.sql dan mysql\seed.sql lewat phpMyAdmin.
    pause
    exit /b 1
)

echo Mengimpor struktur tabel (schema.sql)...
"%MYSQL_BIN%" -u root < mysql\schema.sql
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [GAGAL] Tidak dapat terhubung ke MySQL!
    echo Harap buka XAMPP Control Panel dan klik tombol [Start] pada MySQL.
    pause
    exit /b 1
)

echo Mengimpor data awal hidangan dan meja (seed.sql)...
"%MYSQL_BIN%" -u root senyap_kopi < mysql\seed.sql

echo.
echo ========================================================
echo [SUKSES] Database senyap_kopi berhasil dibuat di MySQL XAMPP!
echo Tabel menu_items, tables, orders, dan staff siap digunakan.
echo ========================================================
pause
