@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0SETUP_POSTGRES.ps1"
set "CODE=%ERRORLEVEL%"
pause
exit /b %CODE%
