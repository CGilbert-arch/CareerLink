# Job Listing Website - Complete Setup Instructions

## 🚀 Quick Start Guide

This guide will help you set up the complete Job Listing Website with Laravel backend and React frontend.

## Prerequisites

Before you begin, ensure you have the following installed:

- **PHP 8.1 or higher** - [Download PHP](https://www.php.net/downloads)
- **Composer** - [Download Composer](https://getcomposer.org/download/)
- **Node.js 18+** and npm - [Download Node.js](https://nodejs.org/)
- **XAMPP** (for MySQL) - [Download XAMPP](https://www.apachefriends.org/)
- **Git** - [Download Git](https://git-scm.com/)

## 📁 Project Structure

```
job-listing-website/
├── backend/              # Laravel API
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── ...
├── src/                  # React Frontend
│   ├── app/
│   ├── services/
│   ├── contexts/
│   └── ...
├── SETUP_INSTRUCTIONS.md
└── IMPLEMENTATION_GUIDE.md
```

## 🔧 Backend Setup (Laravel)

### Step 1: Start XAMPP

1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL** services
3. Click **Admin** button next to MySQL to open phpMyAdmin
4. Create a new database named `job_listing_db`

### Step 2: Install Laravel

Since this is a fresh Laravel project, you need to create it first:

```bash
# Navigate to the project root
cd job-listing-website

# Create Laravel project in backend folder
composer create-project laravel/laravel backend

# Or if backend folder exists, navigate to it
cd backend
composer install
```

### Step 3: Configure Environment

```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

Edit the `.env` file with your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=job_listing_db
DB_USERNAME=root
DB_PASSWORD=

# CORS Configuration
SANCTUM_STATEFUL_DOMAINS=localhost,localhost:3000,localhost:5173,127.0.0.1,127.0.0.1:8000,::1
SESSION_DOMAIN=localhost
```

### Step 4: Install Laravel Sanctum

```bash
# Install Sanctum for API authentication
composer require laravel/sanctum

# Publish Sanctum configuration
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

### Step 5: Copy Project Files

Copy all the files from the `backend/` folder in this project to your Laravel installation:

- Copy `app/Models/*` to `backend/app/Models/`
- Copy `app/Http/Controllers/*` to `backend/app/Http/Controllers/`
- Copy `database/migrations/*` to `backend/database/migrations/`
- Copy `database/seeders/*` to `backend/database/seeders/`
- Copy `routes/api.php` to `backend/routes/api.php`

### Step 6: Configure CORS

Edit `config/cors.php`:

```php
<?php

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['http://localhost:3000', 'http://localhost:5173'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
```

### Step 7: Update Kernel

Edit `app/Http/Kernel.php` and add Sanctum middleware:

```php
'api' => [
    \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
    'throttle:api',
    \Illuminate\Routing\Middleware\SubstituteBindings::class,
],
```

### Step 8: Run Migrations and Seeders

```bash
# Run migrations to create database tables
php artisan migrate

# Seed the database with initial data
php artisan db:seed

# Create storage link for file uploads
php artisan storage:link
```

### Step 9: Start Laravel Server

```bash
# Start the development server
php artisan serve

# Server will run at: http://localhost:8000
```

**Default Admin Credentials:**
- Email: `admin@jobconnect.com`
- Password: `password`

**Test User Credentials:**
- Email: `john@example.com`
- Password: `password`

## 🎨 Frontend Setup (React + Vite)

### Step 1: Install Dependencies

```bash
# Navigate to project root (if in backend folder)
cd ..

# Install npm packages
npm install

# Install axios for API calls
npm install axios
```

### Step 2: Configure Environment

The `.env` file should already exist with:

```env
VITE_API_URL=http://localhost:8000/api
```

If not, create it with the above content.

### Step 3: Start Development Server

```bash
# Start Vite development server
npm run dev

# Server will run at: http://localhost:5173
```

## 🧪 Testing the Application

### 1. Test Public Pages

1. Open browser and go to `http://localhost:5173`
2. You should see the landing page
3. Browse jobs (will show empty until you create some)
4. View categories

### 2. Test Job Seeker Flow

1. Click "Register" and create a job seeker account
2. Login with your credentials
3. Browse jobs
4. Apply for a job (upload resume)
5. View your applications in dashboard
6. Save/bookmark jobs

### 3. Test Employer Flow

1. Register as an employer (provide company details)
2. Your account will be **pending approval**
3. Login as admin to approve the company
4. After approval, employer can:
   - Post jobs
   - View applicants
   - Manage job listings
   - Update application status

### 4. Test Admin Flow

1. Login with admin credentials
2. Access admin dashboard
3. Approve/reject pending companies
4. Manage users
5. Manage all jobs
6. View activity logs
7. Monitor system statistics

## 📊 Database Schema

The system creates the following tables:

- `users` - All user accounts
- `companies` - Company profiles (for employers)
- `categories` - Job categories
- `jobs` - Job postings
- `applications` - Job applications
- `saved_jobs` - Bookmarked jobs
- `notifications` - User notifications
- `activity_logs` - System activity tracking
- `career_articles` - Career advice content

## 🔐 Security Features

✅ **Implemented:**
- CSRF Protection (Laravel Sanctum)
- SQL Injection Prevention (Eloquent ORM)
- XSS Protection (React auto-escaping)
- Password Hashing (bcrypt)
- File Upload Validation
- Role-Based Access Control
- API Token Authentication
- Input Validation
- Activity Logging

## 🎯 Key Features

### For Job Seekers:
- Browse and search jobs
- Filter by category, location, type
- Apply for jobs with resume upload
- Save/bookmark jobs
- Track application status
- Update profile
- Receive notifications

### For Employers:
- Company registration with approval workflow
- Post and manage jobs
- View and manage applicants
- Download resumes
- Update application status
- Company profile management
- Analytics dashboard

### For Administrators:
- Approve/reject company registrations
- Manage all users
- Manage all jobs
- View activity logs
- System statistics
- Monitor platform activity
- Send notifications

## 🐛 Troubleshooting

### Backend Issues

**Error: "SQLSTATE[HY000] [1045] Access denied"**
- Check MySQL is running in XAMPP
- Verify database credentials in `.env`
- Ensure database `job_listing_db` exists

**Error: "Class 'Laravel\Sanctum\...' not found"**
```bash
composer require laravel/sanctum
php artisan config:clear
```

**Error: "Storage link not found"**
```bash
php artisan storage:link
```

**CORS Errors:**
- Check `config/cors.php` has correct origins
- Restart Laravel server after changes
- Clear config cache: `php artisan config:clear`

### Frontend Issues

**Error: "Network Error" or "Failed to fetch"**
- Ensure Laravel server is running on port 8000
- Check `.env` has correct `VITE_API_URL`
- Verify CORS configuration in Laravel

**Error: "Module not found"**
```bash
npm install
```

**Port already in use:**
```bash
# Use different port
npm run dev -- --port 3000
```

## 📝 API Endpoints

### Public Endpoints
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/jobs` - List jobs
- `GET /api/jobs/{id}` - Job details
- `GET /api/categories` - List categories
- `GET /api/statistics` - Platform statistics

### Protected Endpoints (require authentication)
- `POST /api/logout` - Logout
- `GET /api/me` - Get current user
- `POST /api/jobs/{id}/apply` - Apply for job
- `GET /api/applications` - User's applications
- `POST /api/jobs/{id}/save` - Save/unsave job
- `GET /api/saved-jobs` - Saved jobs

### Employer Endpoints
- `POST /api/employer/jobs` - Create job
- `GET /api/employer/jobs` - List employer's jobs
- `PUT /api/employer/jobs/{id}` - Update job
- `DELETE /api/employer/jobs/{id}` - Delete job
- `GET /api/employer/jobs/{id}/applicants` - View applicants

### Admin Endpoints
- `GET /api/admin/dashboard` - Admin statistics
- `GET /api/admin/users` - List all users
- `GET /api/admin/companies/pending` - Pending companies
- `POST /api/admin/companies/{id}/approve` - Approve company
- `POST /api/admin/companies/{id}/reject` - Reject company
- `GET /api/admin/activity-logs` - Activity logs

## 🚀 Production Deployment

### Backend (Laravel)

1. **Environment Configuration:**
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com
```

2. **Optimize Laravel:**
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
composer install --optimize-autoloader --no-dev
```

3. **Set up proper database**
4. **Configure file storage (AWS S3 recommended)**
5. **Set up queue workers for notifications**
6. **Enable HTTPS**
7. **Set up backup system**

### Frontend (React)

1. **Build for production:**
```bash
npm run build
```

2. **Deploy `dist/` folder to:**
   - Netlify
   - Vercel
   - AWS S3 + CloudFront
   - Your web server

3. **Update environment variables:**
```env
VITE_API_URL=https://api.yourdomain.com/api
```

## 📚 Additional Resources

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Laravel Sanctum](https://laravel.com/docs/sanctum)
- [Vite Documentation](https://vitejs.dev)

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the `IMPLEMENTATION_GUIDE.md` for detailed implementation details
3. Ensure all prerequisites are installed correctly
4. Verify database connection and migrations
5. Check browser console and Laravel logs for errors

## ✅ Verification Checklist

- [ ] XAMPP MySQL is running
- [ ] Database `job_listing_db` created
- [ ] Laravel dependencies installed (`composer install`)
- [ ] Environment file configured (`.env`)
- [ ] Migrations run successfully
- [ ] Database seeded with initial data
- [ ] Laravel server running on port 8000
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Frontend server running on port 5173
- [ ] Can access landing page
- [ ] Can register new user
- [ ] Can login
- [ ] Can browse jobs
- [ ] Admin can approve companies
- [ ] Employer can post jobs
- [ ] Job seeker can apply

## 🎉 Success!

If all steps completed successfully, you now have a fully functional Job Listing Website with:

- ✅ Complete authentication system
- ✅ Role-based access control
- ✅ Company approval workflow
- ✅ Job posting and management
- ✅ Application system with resume upload
- ✅ Real-time notifications
- ✅ Activity logging
- ✅ Admin dashboard
- ✅ Employer dashboard
- ✅ Job seeker dashboard

**Happy coding! 🚀**
