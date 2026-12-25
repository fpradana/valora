@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_CP50_QA.ps1" %*
set "CODE=%ERRORLEVEL%"
echo CP50 QA exit: %CODE%
pause
exit /b %CODE%
