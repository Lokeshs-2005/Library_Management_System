@echo off
echo ========================================
echo Starting Library Management Backend
echo ========================================
echo.

cd backend
echo Checking setup...
npm run check
echo.

if %ERRORLEVEL% EQU 0 (
    echo Starting backend server...
    echo.
    npm run dev
) else (
    echo.
    echo Setup incomplete! Please run setup first.
    echo See START-NOW.md for instructions.
    pause
)
