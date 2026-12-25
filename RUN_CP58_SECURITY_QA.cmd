@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_CP58_SECURITY_QA.ps1"
set "CODE=%ERRORLEVEL%"
echo CP58 security QA exit: %CODE%
pause
exit /b %CODE%
