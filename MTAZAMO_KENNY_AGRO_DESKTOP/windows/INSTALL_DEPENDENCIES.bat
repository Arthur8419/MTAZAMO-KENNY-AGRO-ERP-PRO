@echo off
setlocal
cd /d "%~dp0\\.."
echo Installing ERP application dependencies...
call npm install
if errorlevel 1 goto fail
if not exist .env (
  copy .env.example .env >nul
  if errorlevel 1 goto envfail
  echo Created .env from template. Configure database credentials before starting.
) else (echo Existing .env is preserved; it will not be overwritten.)
if not exist .env goto envfail
echo Dependencies installed. Configure .env with PostgreSQL DATABASE_URL and a unique JWT_SECRET.
echo Read docs\\WINDOWS_SETUP.md before initializing the database.
pause
exit /b 0
:envfail
echo Could not create .env. Create it by copying .env.example.
:fail
pause
exit /b 1
