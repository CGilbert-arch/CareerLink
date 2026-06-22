@echo off
echo ╔══════════════════════════════════════════════════════════════════════╗
echo ║          COMPLETE INSTALLATION - Job Listing Website                ║
echo ║                  Installing All Dependencies                         ║
echo ╔══════════════════════════════════════════════════════════════════════╝
echo.

echo ========================================
echo STEP 1: Installing Frontend Dependencies
echo ========================================
echo.

echo Installing npm packages...
call npm install

echo.
echo Installing additional TypeScript dependencies...
call npm install --save-dev @types/node @types/react @types/react-dom typescript

echo.
echo Installing axios for API calls...
call npm install axios

echo.
echo ✓ Frontend dependencies installed!
echo.

echo ========================================
echo STEP 2: Checking Backend Setup
echo ========================================
echo.

if not exist "backend" (
    echo ERROR: Backend folder not found!
    echo.
    echo Please ensure you have the backend folder in your project.
    echo The backend folder should contain Laravel files.
    echo.
    pause
    exit /b 1
)

cd backend

echo Checking if composer.json exists...
if not exist "composer.json" (
    echo.
    echo ========================================
    echo CREATING LARAVEL PROJECT
    echo ========================================
    echo.
    echo Backend folder exists but no Laravel installation found.
    echo Creating fresh Laravel installation...
    echo.
    
    cd ..
    echo Installing Laravel in backend folder...
    call composer create-project laravel/laravel backend-temp
    
    echo Moving Laravel files to backend folder...
    xcopy /E /I /Y backend-temp\* backend\
    rmdir /S /Q backend-temp
    
    cd backend
    echo ✓ Laravel installed!
)

echo.
echo Installing Laravel dependencies...
call composer install

echo.
echo Installing Laravel Sanctum...
call composer require laravel/sanctum

echo.
echo ✓ Backend dependencies installed!
echo.

echo ========================================
echo STEP 3: Environment Configuration
echo ========================================
echo.

if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
    echo ✓ .env file created!
) else (
    echo .env file already exists!
)

echo.
echo Generating application key...
call php artisan key:generate

echo.
echo Publishing Sanctum configuration...
call php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

echo.
echo ✓ Environment configured!
echo.

echo ========================================
echo IMPORTANT: DATABASE SETUP
echo ========================================
echo.
echo Before continuing, please:
echo.
echo 1. Open XAMPP Control Panel
echo 2. Start MySQL (click Start button)
echo 3. Click Admin button next to MySQL
echo 4. In phpMyAdmin, click "New" in left sidebar
echo 5. Create database named: job_listing_db
echo 6. Click Create button
echo.
echo ========================================
echo.
set /p ready="Have you created the database? (Y/N): "

if /i "%ready%" NEQ "Y" (
    echo.
    echo Please create the database first, then run this script again.
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo STEP 4: Database Migration
echo ========================================
echo.

echo Running database migrations...
call php artisan migrate

if errorlevel 1 (
    echo.
    echo ========================================
    echo DATABASE CONNECTION ERROR
    echo ========================================
    echo.
    echo Please check:
    echo 1. XAMPP MySQL is running
    echo 2. Database "job_listing_db" exists
    echo 3. .env file has correct settings:
    echo    DB_DATABASE=job_listing_db
    echo    DB_USERNAME=root
    echo    DB_PASSWORD=
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Database tables created!
echo.

echo ========================================
echo STEP 5: Seeding Database
echo ========================================
echo.

echo Adding initial data (admin user, categories)...
call php artisan db:seed

echo.
echo ✓ Database seeded!
echo.

echo ========================================
echo STEP 6: Creating Storage Link
echo ========================================
echo.

call php artisan storage:link

echo.
echo ✓ Storage link created!
echo.

cd ..

echo.
echo ╔══════════════════════════════════════════════════════════════════════╗
echo ║                    INSTALLATION COMPLETE!                            ║
echo ╚══════════════════════════════════════════════════════════════════════╝
echo.
echo ✓ Frontend dependencies installed
echo ✓ Backend dependencies installed
echo ✓ Database migrated
echo ✓ Initial data seeded
echo ✓ Storage configured
echo.
echo ========================================
echo DEFAULT LOGIN CREDENTIALS
echo ========================================
echo.
echo Admin Account:
echo   Email:    admin@jobconnect.com
echo   Password: password
echo.
echo Test User Account:
echo   Email:    john@example.com
echo   Password: password
echo.
echo ========================================
echo NEXT STEPS
echo ========================================
echo.
echo The system is now ready to run!
echo.
echo To start the system, you need TWO command prompts:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   php artisan serve
echo.
echo Terminal 2 (Frontend):
echo   npm run dev
echo.
echo Then open browser: http://localhost:5173
echo.
echo ========================================
echo.
echo Would you like to start the servers now?
set /p start="Start servers? (Y/N): "

if /i "%start%"=="Y" (
    echo.
    echo Starting backend server...
    echo Backend will run at: http://localhost:8000
    echo.
    echo NOTE: Frontend will need to be started in a separate terminal
    echo Run: npm run dev
    echo.
    cd backend
    php artisan serve
) else (
    echo.
    echo Installation complete! Run the servers when ready.
    echo.
    pause
)
