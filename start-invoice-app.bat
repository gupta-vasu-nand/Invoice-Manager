@echo off
title Invoice Management System
color 0A
cls

echo ========================================
echo    Starting Invoice Management System
echo ========================================
echo.

:: Set MongoDB path (CHANGE THIS TO YOUR ACTUAL PATH)
set "MONGO_PATH=C:\Program Files\MongoDB\Server\8.2\bin"
set "PATH=%PATH%;%MONGO_PATH%"

:: Step 1: Check if MongoDB is installed
echo [1/4] Checking MongoDB...
where mongod >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] MongoDB not found!
    echo Please make sure MongoDB is installed.
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo [OK] MongoDB found

:: Step 2: Start MongoDB
echo [2/4] Starting MongoDB...
start /min "MongoDB" mongod --dbpath "C:\data\db"
if %errorlevel% neq 0 (
    echo [WARNING] Could not start MongoDB with default path
    echo Creating local data directory...
    mkdir "data\db" 2>nul
    start /min "MongoDB" mongod --dbpath "data\db"
)
echo [OK] MongoDB started

:: Wait for MongoDB to initialize
timeout /t 5 /nobreak >nul

:: Step 3: Install dependencies if needed
echo [3/4] Checking dependencies...
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install packages!
        pause
        exit /b 1
    )
)
echo [OK] Dependencies ready

:: Step 4: Start Node.js server
echo [4/4] Starting server...
start /min "Invoice Server" node server.js

:: Wait for server to start
timeout /t 3 /nobreak >nul

:: Open in default browser
echo Opening application in browser...
start http://localhost:3000

echo.
echo ========================================
echo    Application Started Successfully!
echo ========================================
echo.
echo Server: http://localhost:3000
echo.
echo [IMPORTANT] To stop the application:
echo   1. Close this window
echo   2. Run stop-app.bat (if created)
echo.
echo Press any key to stop the application...
pause >nul

:: Cleanup when user presses a key
echo.
echo Stopping services...
taskkill /f /im mongod.exe >nul 2>nul
taskkill /f /im node.exe >nul 2>nul
echo All services stopped.
timeout /t 2 /nobreak >nul