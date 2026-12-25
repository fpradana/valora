@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_CP74_QA.ps1" %*
set "CODE=%ERRORLEVEL%"
echo CP74 QA exit: %CODE%
pause
exit /b %CODE%
