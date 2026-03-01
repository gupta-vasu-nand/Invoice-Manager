@echo off
title Invoice Management System - Installation
color 0A
cls

echo ╔══════════════════════════════════════════════════════════╗
echo ║           Invoice Management System - Setup              ║
echo ╚══════════════════════════════════════════════════════════╝
echo.

:: Check Node.js
echo Checking Node.js...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ✗ Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js found

:: Install dependencies
echo.
echo Installing dependencies...
call npm install

:: Install electron globally (optional)
echo.
echo Installing Electron...
call npm install electron --save-dev

echo.
echo ✓ Installation complete!
echo.
echo You can now run 'start-invoice.bat' to launch the application.
echo.
pause