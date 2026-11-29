Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       MEMULIHKAN PROJECT KE SUPABASE (RESTORE)         " -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Mengembalikan file-file Supabase dari backup_supabase/..." -ForegroundColor Yellow

Copy-Item -Recurse -Force "backup_supabase\lib_supabase\*" "lib\supabase\"
Copy-Item -Force "backup_supabase\queries.ts" "lib\queries.ts"
Copy-Item -Force "backup_supabase\default-data.ts" "lib\default-data.ts"
Copy-Item -Force "backup_supabase\.env.local.supabase" ".env.local"
Copy-Item -Force "backup_supabase\components\OrderApp.tsx" "components\OrderApp.tsx"
Copy-Item -Recurse -Force "backup_supabase\components\admin\*" "components\admin\"
Copy-Item -Force "backup_supabase\app\staff\login\page.tsx" "app\staff\login\page.tsx"
Copy-Item -Force "backup_supabase\app\admin\layout.tsx" "app\admin\layout.tsx"
Copy-Item -Force "backup_supabase\app\admin\page.tsx" "app\admin\page.tsx"
Copy-Item -Force "backup_supabase\app\kasir\layout.tsx" "app\kasir\layout.tsx"
Copy-Item -Force "backup_supabase\app\kasir\page.tsx" "app\kasir\page.tsx"
Copy-Item -Force "backup_supabase\app\page.tsx" "app\page.tsx"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Green
Write-Host "[SUKSES] Seluruh file dan konfigurasi Supabase telah dipulihkan!" -ForegroundColor Green
Write-Host "Jalankan 'npm run dev' untuk memulai." -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green
