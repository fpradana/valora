@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0RUN_CP56_QA.ps1" %*
set "CODE=%ERRORLEVEL%"
echo CP56 QA exit: %CODE%
pause
exit /b %CODE%
