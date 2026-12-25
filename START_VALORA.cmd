@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (echo Install Node.js 22 atau lebih baru. & pause & exit /b 1)
set VALORA_ALLOW_PERSONA=
if not exist "node_modules\next\package.json" (
 echo Menginstal dependency DEV 0.14...
 call npm.cmd install
 if errorlevel 1 (pause & exit /b 1)
)
if not exist "node_modules\read-excel-file\package.json" (
 echo Install dependency DEV 0.14 terbaru.
 call npm.cmd install
 if errorlevel 1 (pause & exit /b 1)
)
if not exist ".env.local" if not defined DATABASE_URL (echo PostgreSQL-first: jalankan SETUP_POSTGRES.cmd dahulu atau gunakan START_JSON_SANDBOX.cmd. & pause & exit /b 1)
set VALORA_STORAGE=postgresql
echo VALORA DEV 0.14 - Next.js - Simulasi saja
call npm.cmd run dev
pause
