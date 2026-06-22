# 🚀 How to Run the Job Listing Website

## Quick Start Guide

Follow these steps to get the system running on your computer.

---

## Prerequisites Check

Before starting, make sure you have:

- ✅ **XAMPP** installed (for MySQL database)
- ✅ **PHP 8.1+** installed
- ✅ **Composer** installed (PHP package manager)
- ✅ **Node.js 18+** installed
- ✅ **npm** installed (comes with Node.js)

### Check Your Installations

Open Command Prompt and run:

```bash
php --version        # Should show 8.1 or higher
composer --version   # Should show Composer version
node --version       # Should show 18 or higher
npm --version        # Should show npm version
```

If any are missing, install them first!

---

## Step-by-Step Instructions

### PART 1: Setup Database (One-time only)

#### 1. Start XAMPP

1. Open **XAMPP Control Panel**
2. Click **Start** next to **Apache**
3. Click **Start** next to **MySQL**
4. Both should show green "Running" status

#### 2. Create Database

1. Click **Admin** button next to MySQL (opens phpMyAdmin)
2. Click **New** in the left sidebar
3. Database name: `job_listing_db`
4. Click **Create**

✅ Database is ready!

---

### PART 2: Setup Backend (One-time only)

#### Option A: Automated Setup (Recommended)

1. Open Command Prompt in your project folder
2. Run:
```bash
setup-backend.bat
```

3. Follow the prompts
4. Wait for it to complete

#### Option B: Manual Setup

1. Open Command Prompt in your project folder
2. Run these commands one by one:

```bash
# Navigate to backend folder
cd backend

# Install Laravel dependencies
composer install

# Copy environment file
copy .env.example .env

# Generate application key
php artisan key:generate

# Install Laravel Sanctum
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# Run database migrations
php artisan migrate

# Seed initial data
php artisan db:seed

# Create storage link
php artisan storage:link
```

✅ Backend is ready!

---

### PART 3: Setup Frontend (One-time only)

#### Option A: Automated Setup (Recommended)

1. Open a **NEW** Command Prompt in your project folder
2. Run:
```bash
setup-frontend.bat
```

#### Option B: Manual Setup

1. Open a **NEW** Command Prompt in your project folder
2. Run:

```bash
# Install dependencies
npm install

# Fix TypeScript (if you see red lines)
npm install --save-dev @types/react @types/react-dom typescript
```

✅ Frontend is ready!

---

## Running the System

### Every Time You Want to Use the System:

You need **TWO** Command Prompt windows open:

#### Window 1: Backend Server

```bash
cd backend
php artisan serve
```

You should see:
```
Starting Laravel development server: http://127.0.0.1:8000
```

✅ **Keep this window open!** Backend is running at http://localhost:8000

#### Window 2: Frontend Server

Open a **NEW** Command Prompt:

```bash
npm run dev
```

You should see:
```
VITE v6.3.5  ready in XXX ms

➜  Local:   http://localhost:5173/
```

✅ **Keep this window open!** Frontend is running at http://localhost:5173

---

## Access the Website

Open your browser and go to:

### 🌐 http://localhost:5173

You should see the Job Listing Website homepage!

---

## Login Credentials

### Admin Account
- **Email:** admin@jobconnect.com
- **Password:** password

### Test Job Seeker
- **Email:** john@example.com
- **Password:** password

---

## Testing the System

### 1. Test as Job Seeker

1. Go to http://localhost:5173
2. Click **Register**
3. Choose **Job Seeker**
4. Fill in the form
5. Click **Create Account**
6. You'll be logged in automatically
7. Browse jobs, apply for jobs, save jobs

### 2. Test as Employer

1. Click **Logout** (if logged in)
2. Click **Register**
3. Choose **Employer**
4. Fill in company details
5. Click **Create Account**
6. You'll see "Pending Approval" message
7. Now login as Admin to approve

### 3. Test as Admin

1. Click **Logout**
2. Click **Login**
3. Email: admin@jobconnect.com
4. Password: password
5. Go to Admin Dashboard
6. Approve the pending company
7. Now the employer can post jobs!

---

## Common Issues & Solutions

### ❌ "Database connection error"

**Solution:**
1. Make sure XAMPP MySQL is running (green in XAMPP)
2. Check database `job_listing_db` exists in phpMyAdmin
3. Check `backend/.env` file has correct database settings:
   ```
   DB_DATABASE=job_listing_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### ❌ "Port 8000 already in use"

**Solution:**
```bash
# Use a different port
php artisan serve --port=8001
```

Then update frontend `.env`:
```
VITE_API_URL=http://localhost:8001/api
```

### ❌ "Port 5173 already in use"

**Solution:**
```bash
npm run dev -- --port 3000
```

### ❌ "CORS error" in browser console

**Solution:**
1. Make sure backend is running
2. Check `backend/config/cors.php` has:
   ```php
   'allowed_origins' => ['http://localhost:5173'],
   ```
3. Restart backend server

### ❌ "Class not found" error

**Solution:**
```bash
cd backend
composer dump-autoload
php artisan config:clear
```

### ❌ Red lines in VS Code

**Solution:**
```bash
npm install
```
Then restart VS Code and restart TypeScript server:
- Press `Ctrl+Shift+P`
- Type "TypeScript: Restart TS Server"

---

## Stopping the System

When you're done:

1. In **Backend window**: Press `Ctrl+C`
2. In **Frontend window**: Press `Ctrl+C`
3. In **XAMPP**: Click **Stop** for Apache and MySQL

---

## Quick Reference

### Start Everything
```bash
# Terminal 1 (Backend)
cd backend
php artisan serve

# Terminal 2 (Frontend)
npm run dev

# Browser
http://localhost:5173
```

### URLs
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000/api
- **phpMyAdmin:** http://localhost/phpmyadmin

### Default Logins
- **Admin:** admin@jobconnect.com / password
- **Test User:** john@example.com / password

---

## Visual Guide

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR COMPUTER                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │    XAMPP     │  │   Terminal 1 │  │  Terminal 2  │ │
│  │   (MySQL)    │  │   (Backend)  │  │  (Frontend)  │ │
│  │              │  │              │  │              │ │
│  │  MySQL       │  │ php artisan  │  │  npm run dev │ │
│  │  Running ✓   │  │    serve     │  │              │ │
│  │              │  │              │  │              │ │
│  │ Port: 3306   │  │ Port: 8000   │  │ Port: 5173   │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │              Browser                            │   │
│  │  http://localhost:5173                          │   │
│  │                                                 │   │
│  │  ┌─────────────────────────────────────────┐   │   │
│  │  │   Job Listing Website                   │   │   │
│  │  │   (React Frontend)                      │   │   │
│  │  │                                         │   │   │
│  │  │   Talks to Backend API                  │   │   │
│  │  │   http://localhost:8000/api             │   │   │
│  │  └─────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## Next Steps

Once everything is running:

1. ✅ **Explore the website** - Browse jobs, register users
2. ✅ **Test all features** - Apply for jobs, post jobs, admin approval
3. ✅ **Customize** - Modify code to fit your needs
4. ✅ **Deploy** - Follow DEPLOYMENT_CHECKLIST.md for production

---

## Need More Help?

- **Setup Issues:** See SETUP_INSTRUCTIONS.md
- **Quick Commands:** See QUICK_REFERENCE.md
- **TypeScript Issues:** See TYPESCRIPT_SETUP.md
- **Deployment:** See DEPLOYMENT_CHECKLIST.md

---

## Summary Checklist

Before running:
- [ ] XAMPP MySQL is running
- [ ] Database `job_listing_db` exists
- [ ] Backend dependencies installed (`composer install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend `.env` file configured

To run:
- [ ] Terminal 1: `cd backend && php artisan serve`
- [ ] Terminal 2: `npm run dev`
- [ ] Browser: http://localhost:5173

✅ **You're all set! Happy coding!** 🚀
