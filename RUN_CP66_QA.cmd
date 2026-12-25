@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_CP66_QA.ps1" %*
set "CODE=%ERRORLEVEL%"
echo CP66 QA exit: %CODE%
pause
exit /b %CODE%
