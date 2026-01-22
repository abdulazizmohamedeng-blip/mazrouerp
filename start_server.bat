@echo off
echo ========================================
echo Starting Abu Mazrou ERP Server
echo ========================================
echo.

cd server

echo Checking if dependencies are installed...
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting server on http://localhost:3000
echo Press Ctrl+C to stop the server
echo.
node server.js

pause
