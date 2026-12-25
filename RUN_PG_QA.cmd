@echo off
cd /d "%~dp0"
if not exist "node_modules\pg\package.json" (echo Jalankan npm.cmd install dahulu. & pause & exit /b 1)
if not defined VALORA_PG_QA_ADMIN_URL (echo Set VALORA_PG_QA_ADMIN_URL dari PowerShell sesuai README, lalu jalankan npm.cmd run qa:pg. & pause & exit /b 1)
call npm.cmd run qa:pg
set "PG_EXIT=%ERRORLEVEL%"
echo Hasil: QA_PG_RESULTS. Jangan bagikan URL/password.
pause
exit /b %PG_EXIT%
