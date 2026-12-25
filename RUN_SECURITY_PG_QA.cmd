@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_SECURITY_PG_QA.ps1"
set "CODE=%ERRORLEVEL%"
pause
exit /b %CODE%
