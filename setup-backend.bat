@echo off
echo ========================================
echo Job Listing Website - Backend Setup
echo ========================================
echo.

echo Step 1: Checking if backend directory exists...
if not exist "backend" (
    echo Creating backend directory...
    mkdir backend
)

cd backend

echo.
echo Step 2: Installing Laravel dependencies...
call composer install

echo.
echo Step 3: Setting up environment file...
if not exist ".env" (
    copy .env.example .env
    echo Environment file created!
) else (
    echo Environment file already exists!
)

echo.
echo Step 4: Generating application key...
call php artisan key:generate

echo.
echo Step 5: Installing Laravel Sanctum...
call composer require laravel/sanctum
call php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

echo.
echo ========================================
echo IMPORTANT: Configure Database
echo ========================================
echo.
echo 1. Open XAMPP and start MySQL
echo 2. Create database 'job_listing_db' in phpMyAdmin
echo 3. Update .env file with database credentials
echo.
echo Press any key when database is ready...
pause

echo.
echo Step 6: Running migrations...
call php artisan migrate

echo.
echo Step 7: Seeding database...
call php artisan db:seed

echo.
echo Step 8: Creating storage link...
call php artisan storage:link

echo.
echo ========================================
echo Backend Setup Complete!
echo ========================================
echo.
echo Admin Login:
echo Email: admin@jobconnect.com
echo Password: password
echo.
echo Test User Login:
echo Email: john@example.com
echo Password: password
echo.
echo Starting Laravel server...
echo Server will run at: http://localhost:8000
echo.
call php artisan serve
