@echo off
setlocal
cd /d "%~dp0\\.."
echo ================================================
echo MTAZAMO & KENNY AGRO ERP PRO - Windows Installer
echo ================================================
where node >nul 2>nul
if errorlevel 1 (echo Node.js is missing. Install Node.js 22 LTS first.& pause & exit /b 1)
where npm >nul 2>nul
if errorlevel 1 (echo npm is missing. Reinstall Node.js 22 LTS with npm enabled.& pause & exit /b 1)
echo [1/3] Installing project dependencies...
call npm install --no-audit --no-fund
if errorlevel 1 goto fail
echo [2/3] Running source checks...
call npm test
if errorlevel 1 goto fail
echo [3/3] Building Windows installer...
call npm run dist:win
if errorlevel 1 goto fail
echo SUCCESS: Check the release folder for the .exe installer.
if exist "release\\*.exe" dir "release\\*.exe"
pause
exit /b 0
:fail
echo BUILD FAILED. No valid installer is confirmed.
pause
exit /b 1
