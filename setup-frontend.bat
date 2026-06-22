@echo off
echo ========================================
echo Job Listing Website - Frontend Setup
echo ========================================
echo.

echo Step 1: Installing npm dependencies...
call npm install

echo.
echo Step 2: Installing axios for API calls...
call npm install axios

echo.
echo Step 3: Checking environment file...
if not exist ".env" (
    copy .env.example .env
    echo Environment file created!
) else (
    echo Environment file already exists!
)

echo.
echo ========================================
echo Frontend Setup Complete!
echo ========================================
echo.
echo Make sure the Laravel backend is running on http://localhost:8000
echo.
echo Starting development server...
echo Server will run at: http://localhost:5173
echo.
call npm run dev
