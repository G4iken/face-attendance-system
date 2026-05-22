#!/usr/bin/env bash
set -e

echo "========================================"
echo "Face Recognition Attendance System"
echo "========================================"

[ -f backend/.env ] || cp backend/.env.example backend/.env
[ -f frontend/.env ] || cp frontend/.env.example frontend/.env

echo "Installing backend dependencies..."
(cd backend && npm install)

echo "Installing frontend dependencies..."
(cd frontend && npm install && npm run download-models || true)

echo "Starting backend and frontend..."
(cd backend && npm run dev) &
BACKEND_PID=$!
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo "Open: http://localhost:5173"
echo "Admin: admin@example.com / admin123"
wait $BACKEND_PID $FRONTEND_PID
