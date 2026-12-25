@echo off
cd /d "%~dp0"
if exist ".env.local" (echo Gunakan folder baru tanpa konfigurasi PG; jangan fallback pada folder yang sama. & pause & exit /b 1)
if defined DATABASE_URL (echo Hapus DATABASE_URL dari environment sesi dahulu. & pause & exit /b 1)
if not exist "node_modules\next\package.json" (echo Jalankan npm.cmd install dahulu. & pause & exit /b 1)
set VALORA_STORAGE=json
set VALORA_ALLOW_PERSONA=
call npm.cmd run dev
pause
