@echo off
cd /d "%~dp0\\.."
if not exist node_modules\\electron\\dist\\electron.exe (echo Dependencies are missing. Run windows\\INSTALL_DEPENDENCIES.bat first.& pause& exit /b 1)
if not exist .env (echo Missing .env. Copy .env.example to .env and configure PostgreSQL.& pause& exit /b 1)
call npm start
