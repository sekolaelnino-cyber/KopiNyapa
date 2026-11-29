@echo off
title KOPI NYAPA - Startup Script
echo ============================================================
echo           KOPI NYAPA - MENJALANKAN SISTEM LENGKAP
echo ============================================================
echo.

cd /d "%~dp0"

echo [1/3] Memeriksa status MySQL dan Apache XAMPP...
netstat -ano | findstr :3306 >nul
if %errorlevel% neq 0 (
    echo [INFO] MySQL belum aktif. Mencoba menyalakan service MySQL XAMPP...
    if exist "C:\xampp\mysql\bin\mysqld.exe" (
        start "" "C:\xampp\mysql_start.bat"
        ping -n 3 127.0.0.1 >nul
    ) else (
        echo [PERHATIAN] Silakan klik START pada MySQL di XAMPP Control Panel!
    )
) else (
    echo [OK] MySQL XAMPP port 3306 sudah aktif dan berjalan normal!
)

netstat -ano | findstr :80 >nul
if %errorlevel% neq 0 (
    echo [INFO] Apache belum aktif. Mencoba menyalakan service Apache XAMPP...
    if exist "C:\xampp\apache\bin\httpd.exe" (
        start "" "C:\xampp\apache_start.bat"
        ping -n 3 127.0.0.1 >nul
    ) else (
        echo [PERHATIAN] Silakan klik START pada Apache di XAMPP Control Panel!
    )
) else (
    echo [OK] Apache XAMPP port 80 sudah aktif dan berjalan normal!
)

echo.
echo [2/3] Membuka phpMyAdmin di Browser...
start "" "http://localhost/phpmyadmin/index.php?route=/database/structure&db=senyap_kopi"

echo.
echo [3/3] Menjalankan Server Next.js (http://localhost:3000)...
ping -n 3 127.0.0.1 >nul
start "" "http://localhost:3000"
start "" "http://localhost:3000/admin/pesanan"
start "" "http://localhost:3000/admin/laporan"

echo.
echo ============================================================
echo Web Server Next.js sedang berjalan di bawah ini.
echo Jangan tutup jendela terminal ini selama menggunakan web!
echo ============================================================
echo.

npm run dev
