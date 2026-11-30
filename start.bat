@echo off
title TEGAS AI Vision Challenge - Kiosk Launcher
echo ==========================================================
echo    TEGAS AI VISION CHALLENGE - KIOSK LAUNCHER
echo    Tabung Ekonomi Gagasan Anak Sarawak (TEGAS)
echo    Interactive Educational STEM Web Application
echo ==========================================================
echo.

cd /d "%~dp0"

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed or not found in PATH.
    echo Please install Node.js (v18 or higher) from https://nodejs.org/
    pause
    exit /b 1
)

if not exist "backend\.env" (
    if exist ".env.example" (
        echo [CONFIG] Copying .env.example to backend\.env...
        copy .env.example backend\.env >nul
    )
)

if not exist "node_modules\" (
    echo [SETUP] Installing dependencies (first run only)...
    call npm install
    call npm install --prefix backend
    call npm install --prefix frontend
)

echo.
echo [LAUNCHING] Opening browser and starting servers...
start "" "http://localhost:5173"
echo Press [Ctrl + C] anytime to stop both servers.
echo ----------------------------------------------------------
echo.

call npm run dev
pause
