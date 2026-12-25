@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (echo Install Node.js terlebih dahulu. & pause & exit /b 1)
if not exist "node_modules\@playwright\test\package.json" (
 echo Install dependency lokal, termasuk Playwright.
 call npm.cmd install
 if errorlevel 1 (pause & exit /b 1)
)
if not exist "node_modules\read-excel-file\package.json" (
 echo Install dependency DEV 0.14 terbaru.
 call npm.cmd install
 if errorlevel 1 (pause & exit /b 1)
)
echo QA isolated - tidak menggunakan database atau data kerja kamu.
call npm.cmd run qa
set "QA_EXIT=%ERRORLEVEL%"
echo Hasil di QA_RESULTS. Upload ZIP terbaru ke chat. Exit code: %QA_EXIT%
pause
exit /b %QA_EXIT%
