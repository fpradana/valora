@echo off
cd /d "%~dp0"
echo Mode kompatibilitas UI lama - persona bebas, hanya data simulasi.
set DATABASE_URL=
node scripts\demo-server.mjs
pause
