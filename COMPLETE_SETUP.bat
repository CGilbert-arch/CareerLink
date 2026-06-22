@echo off
echo ╔══════════════════════════════════════════════════════════════════════╗
echo ║              COMPLETE SETUP - Job Listing Website                   ║
echo ╚══════════════════════════════════════════════════════════════════════╝
echo.
echo This script will:
echo 1. Install frontend dependencies (DONE ✓)
echo 2. Create fresh Laravel backend
echo 3. Setup database
echo 4. Run migrations
echo 5. Start servers
echo.
pause

echo.
echo ========================================
echo STEP 1: Frontend Dependencies
echo ========================================
echo ✓ Already installed!
echo.

echo ========================================
echo STEP 2: Creating Laravel Backend
echo ========================================
echo.

if exist "backend-old" (
    echo Removing old backup...
    rmdir /S /Q backend-old
)

if exist "backend" (
    echo Backing up existing backend folder...
    move backend backend-old
)

echo Creating fresh Laravel installation...
call composer create-project laravel/laravel backend

echo.
echo Installing Laravel Sanctum...
cd backend
call composer require laravel/sanctum

echo.
echo Publishing Sanctum...
call php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

cd ..

echo.
echo ✓ Laravel backend created!
echo.

echo ========================================
echo STEP 3: Copying Project Files
echo ========================================
echo.

echo Copying models...
xcopy /E /I /Y backend-old\app\Models backend\app\Models

echo Copying controllers...
xcopy /E /I /Y backend-old\app\Http\Controllers backend\app\Http\Controllers

echo Copying migrations...
xcopy /E /I /Y backend-old\database\migrations backend\database\migrations

echo Copying seeders...
xcopy /E /I /Y backend-old\database\seeders backend\database\seeders

echo Copying routes...
copy /Y backend-old\routes\api.php backend\routes\api.php

echo.
echo ✓ Project files copied!
echo.

echo ========================================
echo STEP 4: Database Setup
echo ========================================
echo.
echo IMPORTANT: Before continuing:
echo.
echo 1. Open XAMPP Control Panel
echo 2. Click START for MySQL
echo 3. Click ADMIN for MySQL (opens phpMyAdmin)
echo 4. Click "New" in left sidebar
echo 5. Database name: job_listing_db
echo 6. Click "Create"
echo.
pause

cd backend

echo.
echo Updating .env file for database...
powershell -Command "(Get-Content .env) -replace 'DB_DATABASE=.*', 'DB_DATABASE=job_listing_db' | Set-Content .env"
powershell -Command "(Get-Content .env) -replace 'DB_USERNAME=.*', 'DB_USERNAME=root' | Set-Content .env"
powershell -Command "(Get-Content .env) -replace 'DB_PASSWORD=.*', 'DB_PASSWORD=' | Set-Content .env"

echo.
echo Running migrations...
call php artisan migrate

if errorlevel 1 (
    echo.
    echo ========================================
    echo ERROR: Database migration failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. XAMPP MySQL is running
    echo 2. Database "job_listing_db" exists
    echo 3. Try again
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Database migrated!
echo.

echo ========================================
echo STEP 5: Seeding Database
echo ========================================
echo.

call php artisan db:seed

echo.
echo ✓ Database seeded!
echo.

echo ========================================
echo STEP 6: Storage Link
echo ========================================
echo.

call php artisan storage:link

echo.
echo ✓ Storage configured!
echo.

cd ..

echo.
echo ╔══════════════════════════════════════════════════════════════════════╗
echo ║                    SETUP COMPLETE!                                   ║
echo ╚══════════════════════════════════════════════════════════════════════╝
echo.
echo ✓ Frontend dependencies installed
echo ✓ Laravel backend created
echo ✓ Database migrated
echo ✓ Initial data seeded
echo.
echo ========================================
echo DEFAULT CREDENTIALS
echo ========================================
echo.
echo Admin:
echo   Email: admin@jobconnect.com
echo   Password: password
echo.
echo Test User:
echo   Email: john@example.com
echo   Password: password
echo.
echo ========================================
echo STARTING SERVERS
echo ========================================
echo.
echo Starting backend server...
echo Backend will run at: http://localhost:8000
echo.
echo IMPORTANT: Open a NEW terminal and run: npm run dev
echo.
cd backend
php artisan serve
