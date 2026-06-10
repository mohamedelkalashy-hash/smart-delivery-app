@echo off
title Smart Delivery App - Launcher
color 0A

echo.
echo  ============================================
echo    SMART DELIVERY PLATFORM - STARTING...
echo  ============================================
echo.

:: ── 1. Build API ──────────────────────────────
echo [1/3] Building API...
cd /d "%~dp0backend"
dotnet build -c Release --nologo -v q >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  ERROR: API build failed. Check backend code.
    pause & exit /b 1
)
echo       API build OK

:: ── 2. Start API server (port 5000) ──────────
echo [2/3] Starting API server on port 5000...
start "Smart Delivery API" /min dotnet run --no-build -c Release
timeout /t 4 /nobreak >nul
echo       API server running

:: ── 3. Start frontend server (port 9000) ──────
echo [3/3] Starting frontend server on port 9000...
cd /d "%~dp0"
start "Smart Delivery Frontend" /min powershell -ExecutionPolicy Bypass -File serve.ps1
timeout /t 2 /nobreak >nul
echo       Frontend server running

:: ── Open browser ──────────────────────────────
echo.
echo  ============================================
echo    OPEN IN BROWSER:
echo    Customer App : http://localhost:9000
echo    Admin Panel  : http://localhost:9000/dashboard.html
echo    API          : http://localhost:5000
echo  ============================================
echo.
start "" "http://localhost:9000"
timeout /t 2 /nobreak >nul
start "" "http://localhost:9000/dashboard.html"

echo  Both servers are running. Close this window to stop.
echo  Press any key to STOP all servers...
pause >nul

:: ── Cleanup ───────────────────────────────────
echo  Stopping servers...
taskkill /FI "WindowTitle eq Smart Delivery API*"      /F >nul 2>&1
taskkill /FI "WindowTitle eq Smart Delivery Frontend*" /F >nul 2>&1
echo  Done. Goodbye!
timeout /t 2 /nobreak >nul
