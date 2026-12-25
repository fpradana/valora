@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_PG_ALL_QA.ps1"
set "CODE=%ERRORLEVEL%"
pause
exit /b %CODE%
