# ⚡ Quick Reference Guide

## 🚀 Quick Start Commands

### Backend (Laravel)
```bash
# Setup
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan storage:link

# Run
php artisan serve
# → http://localhost:8000
```

### Frontend (React)
```bash
# Setup
npm install

# Run
npm run dev
# → http://localhost:5173
```

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@jobconnect.com | password |
| Test User | john@example.com | password |

## 📁 Important Files

| File | Purpose |
|------|---------|
| `backend/.env` | Backend configuration |
| `.env` | Frontend configuration |
| `backend/routes/api.php` | API routes |
| `src/services/api.ts` | API service layer |
| `src/contexts/AuthContext.tsx` | Authentication |

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| phpMyAdmin | http://localhost/phpmyadmin |

## 📊 Database

| Item | Value |
|------|-------|
| Database Name | job_listing_db |
| Username | root |
| Password | (empty) |
| Host | 127.0.0.1 |
| Port | 3306 |

## 🔧 Common Commands

### Laravel
```bash
# Clear cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Database
php artisan migrate:fresh --seed  # Reset database
php artisan migrate:rollback      # Rollback last migration
php artisan db:seed               # Seed data

# Optimization
php artisan optimize
php artisan config:cache
php artisan route:cache
```

### NPM
```bash
npm install          # Install dependencies
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
```

## 🐛 Troubleshooting

### Backend Issues

**Database connection error**
```bash
# Check MySQL is running in XAMPP
# Verify .env database credentials
# Create database: job_listing_db
```

**Class not found**
```bash
composer dump-autoload
php artisan config:clear
```

**Storage link error**
```bash
php artisan storage:link
```

### Frontend Issues

**Module not found**
```bash
npm install
```

**API connection error**
```bash
# Check backend is running on port 8000
# Verify .env has correct VITE_API_URL
```

**Port already in use**
```bash
npm run dev -- --port 3000
```

## 📝 API Quick Reference

### Authentication
```javascript
// Register
POST /api/register
Body: { name, email, password, password_confirmation, role }

// Login
POST /api/login
Body: { email, password }

// Logout
POST /api/logout
Headers: { Authorization: Bearer {token} }
```

### Jobs
```javascript
// List jobs
GET /api/jobs?search=&category=&location=

// Get job
GET /api/jobs/{id}

// Apply for job
POST /api/jobs/{id}/apply
Body: FormData { resume, cover_letter }
```

### Employer
```javascript
// Create job
POST /api/employer/jobs
Body: { title, category_id, description, ... }

// Get applicants
GET /api/employer/jobs/{id}/applicants
```

### Admin
```javascript
// Pending companies
GET /api/admin/companies/pending

// Approve company
POST /api/admin/companies/{id}/approve

// Dashboard stats
GET /api/admin/dashboard
```

## 🔒 Security Headers

```javascript
// Required headers for API requests
{
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'Authorization': 'Bearer {token}'
}
```

## 📦 File Upload

```javascript
// Resume upload
const formData = new FormData();
formData.append('resume', file);
formData.append('cover_letter', text);

axios.post('/api/jobs/{id}/apply', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

## 🎨 Color Scheme

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Blue | #2563eb | Buttons, links |
| Success Green | #10b981 | Success states |
| Warning Yellow | #f59e0b | Warnings |
| Error Red | #ef4444 | Errors |
| Gray | #6b7280 | Text, borders |

## 📱 Responsive Breakpoints

```css
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Large desktop */
```

## 🔄 User Roles

| Role | Code | Permissions |
|------|------|-------------|
| Admin | admin | Full access |
| Employer | employer | Post jobs, view applicants |
| Job Seeker | seeker | Browse, apply for jobs |

## 📊 Application Status

| Status | Description |
|--------|-------------|
| pending | Just submitted |
| under_review | Being reviewed |
| interview | Interview scheduled |
| accepted | Offer made |
| rejected | Not selected |

## 🏢 Company Status

| Status | Description |
|--------|-------------|
| pending | Awaiting approval |
| approved | Can post jobs |
| rejected | Cannot post jobs |

## 🔔 Notification Types

| Type | Trigger |
|------|---------|
| new_application | Job seeker applies |
| application_status_updated | Status changed |
| company_approved | Admin approves |
| company_rejected | Admin rejects |

## 📈 Useful Queries

```sql
-- Count users by role
SELECT role, COUNT(*) FROM users GROUP BY role;

-- Active jobs
SELECT * FROM jobs WHERE status = 'active';

-- Pending companies
SELECT * FROM companies WHERE approval_status = 'pending';

-- Recent applications
SELECT * FROM applications ORDER BY created_at DESC LIMIT 10;
```

## 🛠️ Development Tools

| Tool | Purpose |
|------|---------|
| phpMyAdmin | Database management |
| Postman | API testing |
| Browser DevTools | Frontend debugging |
| Laravel Telescope | Backend debugging (optional) |

## 📚 Documentation Links

- [Laravel Docs](https://laravel.com/docs)
- [React Docs](https://react.dev)
- [TailwindCSS](https://tailwindcss.com)
- [Axios](https://axios-http.com)
- [Vite](https://vitejs.dev)

## 🎯 Testing Checklist

- [ ] Register as job seeker
- [ ] Register as employer
- [ ] Login as admin
- [ ] Approve company
- [ ] Post a job
- [ ] Apply for job
- [ ] Update application status
- [ ] View dashboard
- [ ] Check notifications
- [ ] Test file upload

## 💡 Pro Tips

1. **Use Laravel Tinker** for quick database queries
   ```bash
   php artisan tinker
   User::count()
   ```

2. **Check logs** for errors
   ```bash
   tail -f storage/logs/laravel.log
   ```

3. **Use browser DevTools** Network tab to debug API calls

4. **Clear everything** when in doubt
   ```bash
   php artisan optimize:clear
   ```

5. **Test with different roles** to ensure proper authorization

## 🚨 Emergency Commands

```bash
# Reset everything
php artisan migrate:fresh --seed
php artisan cache:clear
php artisan config:clear
npm install
npm run dev

# Fix permissions (Linux/Mac)
chmod -R 775 storage bootstrap/cache

# Regenerate key
php artisan key:generate
```

## 📞 Quick Help

| Issue | Solution |
|-------|----------|
| Can't login | Check database, verify credentials |
| 404 errors | Check routes, restart server |
| CORS errors | Check config/cors.php |
| File upload fails | Check storage permissions |
| Slow queries | Add database indexes |

---

**Keep this guide handy for quick reference during development!**
