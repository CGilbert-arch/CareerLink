# ⚡ START HERE - Quick Start

## 🎯 Goal
Get the Job Listing Website running in 5 minutes!

---

## ✅ Step 1: Start XAMPP (30 seconds)

1. Open **XAMPP Control Panel**
2. Click **Start** for **MySQL**
3. Click **Admin** for MySQL
4. Create database: `job_listing_db`

---

## ✅ Step 2: Setup Backend (2 minutes)

Open Command Prompt in project folder:

```bash
setup-backend.bat
```

Wait for it to finish. When asked, press any key after database is ready.

---

## ✅ Step 3: Setup Frontend (1 minute)

Open a **NEW** Command Prompt:

```bash
setup-frontend.bat
```

---

## ✅ Step 4: Run the System (30 seconds)

Keep both Command Prompts open!

**Backend is already running** from setup-backend.bat at http://localhost:8000

**Frontend is already running** from setup-frontend.bat at http://localhost:5173

---

## 🌐 Step 5: Open Website

Go to: **http://localhost:5173**

---

## 🔑 Login

**Admin:**
- Email: `admin@jobconnect.com`
- Password: `password`

**Test User:**
- Email: `john@example.com`
- Password: `password`

---

## 🎉 Done!

You're now running the complete Job Listing Website!

### What to do next:

1. **Browse jobs** - See the job listings
2. **Register** - Create a new account (Job Seeker or Employer)
3. **Login as Admin** - Approve companies
4. **Post jobs** - As an approved employer
5. **Apply for jobs** - As a job seeker

---

## ❌ Problems?

### Backend not running?
```bash
cd backend
php artisan serve
```

### Frontend not running?
```bash
npm run dev
```

### Database error?
- Make sure XAMPP MySQL is running (green)
- Make sure database `job_listing_db` exists

### Need detailed help?
See **HOW_TO_RUN.md** for complete instructions.

---

## 📁 Project Structure

```
Your Computer
├── XAMPP (MySQL Database)
├── Terminal 1: Backend (Laravel) - Port 8000
├── Terminal 2: Frontend (React) - Port 5173
└── Browser: http://localhost:5173
```

---

## 🚀 That's it!

**Frontend:** http://localhost:5173
**Backend:** http://localhost:8000/api

Both should be running. Enjoy! 🎉
