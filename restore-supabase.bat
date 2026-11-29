@echo off
echo ========================================================
echo       MEMULIHKAN PROJECT KE SUPABASE (RESTORE)
echo ========================================================
echo.
echo Mengembalikan file-file Supabase dari backup_supabase/...

xcopy /E /Y /I "backup_supabase\lib_supabase\*" "lib\supabase\"
copy /Y "backup_supabase\queries.ts" "lib\queries.ts"
copy /Y "backup_supabase\default-data.ts" "lib\default-data.ts"
copy /Y "backup_supabase\.env.local.supabase" ".env.local"
copy /Y "backup_supabase\components\OrderApp.tsx" "components\OrderApp.tsx"
xcopy /E /Y /I "backup_supabase\components\admin\*" "components\admin\"
copy /Y "backup_supabase\app\staff\login\page.tsx" "app\staff\login\page.tsx"
copy /Y "backup_supabase\app\admin\layout.tsx" "app\admin\layout.tsx"
copy /Y "backup_supabase\app\admin\page.tsx" "app\admin\page.tsx"
copy /Y "backup_supabase\app\kasir\layout.tsx" "app\kasir\layout.tsx"
copy /Y "backup_supabase\app\kasir\page.tsx" "app\kasir\page.tsx"
copy /Y "backup_supabase\app\page.tsx" "app\page.tsx"

echo.
echo ========================================================
echo [SUKSES] Seluruh konfigurasi dan kode Supabase telah pulih 100%%!
echo Silakan jalankan: npm run dev
echo ========================================================
pause
