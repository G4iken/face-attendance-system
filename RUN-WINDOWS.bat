@echo off
title Face Attendance System Setup and Run

echo ========================================
echo Face Recognition Attendance System
echo ========================================
echo.

echo Checking backend environment...
if not exist backend\.env copy backend\.env.example backend\.env

 echo Checking frontend environment...
if not exist frontend\.env copy frontend\.env.example frontend\.env

echo.
echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 goto error
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 goto error

echo.
echo Downloading face recognition models for offline/local use...
call npm run download-models
cd ..

echo.
echo Starting backend and frontend...
start "Face Attendance Backend" cmd /k "cd /d %cd%\backend && npm run dev"
start "Face Attendance Frontend" cmd /k "cd /d %cd%\frontend && npm run dev"

echo.
echo Done. Open this in your browser:
echo http://localhost:5173
echo.
echo Admin login:
echo Email: admin@example.com
echo Password: admin123
pause
exit /b 0

:error
echo.
echo Something failed. Make sure Node.js LTS is installed, then run this file again.
pause
exit /b 1
