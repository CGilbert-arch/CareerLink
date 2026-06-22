# Job Listing Website - Laravel Backend

## Setup Instructions

### Prerequisites
- PHP 8.1 or higher
- Composer
- MySQL (XAMPP)
- Node.js and npm

### Installation Steps

1. **Install Dependencies**
```bash
cd backend
composer install
```

2. **Environment Configuration**
```bash
cp .env.example .env
```

Edit `.env` file with your database credentials:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=job_listing_db
DB_USERNAME=root
DB_PASSWORD=
```

3. **Generate Application Key**
```bash
php artisan key:generate
```

4. **Run Migrations**
```bash
php artisan migrate
```

5. **Seed Database (Optional)**
```bash
php artisan db:seed
```

6. **Create Storage Link**
```bash
php artisan storage:link
```

7. **Start Development Server**
```bash
php artisan serve
```

The API will be available at: `http://localhost:8000/api`

## API Documentation

### Authentication Endpoints
- POST `/api/register` - User registration
- POST `/api/login` - User login
- POST `/api/logout` - User logout
- POST `/api/forgot-password` - Request password reset
- POST `/api/reset-password` - Reset password

### Job Seeker Endpoints
- GET `/api/jobs` - List all jobs (with filters)
- GET `/api/jobs/{id}` - Get job details
- POST `/api/jobs/{id}/apply` - Apply for a job
- GET `/api/applications` - Get user's applications
- POST `/api/jobs/{id}/save` - Save/bookmark a job
- GET `/api/saved-jobs` - Get saved jobs
- PUT `/api/profile` - Update profile
- POST `/api/profile/resume` - Upload resume

### Employer Endpoints
- POST `/api/employer/jobs` - Create job posting
- PUT `/api/employer/jobs/{id}` - Update job posting
- DELETE `/api/employer/jobs/{id}` - Delete job posting
- GET `/api/employer/jobs` - Get employer's jobs
- GET `/api/employer/jobs/{id}/applicants` - Get job applicants
- PUT `/api/employer/profile` - Update company profile

### Admin Endpoints
- GET `/api/admin/users` - List all users
- PUT `/api/admin/users/{id}/status` - Update user status
- DELETE `/api/admin/users/{id}` - Delete user
- GET `/api/admin/companies/pending` - Get pending companies
- POST `/api/admin/companies/{id}/approve` - Approve company
- POST `/api/admin/companies/{id}/reject` - Reject company
- GET `/api/admin/jobs` - List all jobs
- DELETE `/api/admin/jobs/{id}` - Delete job
- GET `/api/admin/activity-logs` - Get activity logs
- GET `/api/admin/statistics` - Get platform statistics

## Database Schema

See `database/migrations/` for complete schema definitions.

## Security Features
- CSRF Protection
- SQL Injection Prevention (Eloquent ORM)
- XSS Protection
- Password Hashing (bcrypt)
- File Upload Validation
- Role-Based Access Control
- API Token Authentication (Laravel Sanctum)
