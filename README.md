# 🚀 Job Listing Website - Full Stack Application

A complete, production-ready job listing platform built with **Laravel (PHP)** backend and **React + TypeScript** frontend. Features include role-based authentication, company approval workflow, job posting, application management, and comprehensive admin controls.

![Tech Stack](https://img.shields.io/badge/Laravel-10.x-red)
![Tech Stack](https://img.shields.io/badge/React-18.x-blue)
![Tech Stack](https://img.shields.io/badge/TypeScript-5.x-blue)
![Tech Stack](https://img.shields.io/badge/MySQL-8.x-orange)
![Tech Stack](https://img.shields.io/badge/TailwindCSS-4.x-cyan)

## ✨ Features

### 🔐 Authentication & Authorization
- Secure user registration and login
- Role-based access control (Admin, Employer, Job Seeker)
- Laravel Sanctum API authentication
- Password hashing and security
- Session management

### 👔 For Employers
- Company registration with **admin approval workflow**
- Post and manage job listings
- View and manage applicants
- Download candidate resumes
- Update application status
- Company profile management
- Analytics dashboard

### 💼 For Job Seekers
- Browse and search jobs with advanced filters
- Apply for jobs with resume upload
- Save/bookmark favorite jobs
- Track application status
- Profile management
- Receive real-time notifications
- Dashboard with application tracking

### 👨‍💼 For Administrators
- Approve/reject company registrations
- Manage all users and companies
- Oversee all job postings
- View system activity logs
- Platform statistics and analytics
- User management (suspend/activate)
- Content moderation

### 🔒 Security Features
- ✅ CSRF Protection
- ✅ SQL Injection Prevention (Eloquent ORM)
- ✅ XSS Protection
- ✅ Password Hashing (bcrypt)
- ✅ File Upload Validation
- ✅ Role-Based Access Control
- ✅ API Token Authentication
- ✅ Input Validation & Sanitization
- ✅ Activity Logging

## 🛠️ Technology Stack

### Backend
- **Laravel 10.x** - PHP Framework
- **MySQL** - Database (via XAMPP)
- **Laravel Sanctum** - API Authentication
- **Eloquent ORM** - Database interactions
- **RESTful API** - Clean API architecture

### Frontend
- **React 18.x** - UI Library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Axios** - HTTP client
- **React Router** - Navigation
- **Radix UI** - Component library

## 📋 Prerequisites

Before you begin, ensure you have installed:

- [PHP 8.1+](https://www.php.net/downloads)
- [Composer](https://getcomposer.org/)
- [Node.js 18+](https://nodejs.org/)
- [XAMPP](https://www.apachefriends.org/) (for MySQL)
- [Git](https://git-scm.com/)

## 🚀 Quick Start

### 🎯 **Want to run it NOW?** → See [START_HERE.md](START_HERE.md)

### 📖 **Need detailed instructions?** → See [HOW_TO_RUN.md](HOW_TO_RUN.md)

### Fix TypeScript Issues First (If you see red lines)

```bash
# Run the TypeScript fix script
fix-typescript.bat

# Or manually:
npm install
```

Then restart your code editor (VS Code) and restart the TypeScript server:
- Press `Ctrl+Shift+P`
- Type "TypeScript: Restart TS Server"
- Press Enter

See [TYPESCRIPT_SETUP.md](TYPESCRIPT_SETUP.md) for detailed instructions.

### Option 1: Automated Setup (Windows)

1. **Clone the repository**
```bash
git clone <repository-url>
cd job-listing-website
```

2. **Setup Backend**
```bash
# Run the automated setup script
setup-backend.bat
```

3. **Setup Frontend** (in a new terminal)
```bash
# Run the automated setup script
setup-frontend.bat
```

### Option 2: Manual Setup

See [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) for detailed manual setup instructions.

## 📖 Documentation

- **[SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)** - Complete setup guide
- **[IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)** - Technical implementation details
- **[backend/README.md](backend/README.md)** - Backend API documentation

## 🔑 Default Credentials

### Admin Account
- **Email:** admin@jobconnect.com
- **Password:** password

### Test User Account
- **Email:** john@example.com
- **Password:** password

## 📁 Project Structure

```
job-listing-website/
├── backend/                    # Laravel Backend
│   ├── app/
│   │   ├── Http/Controllers/  # API Controllers
│   │   └── Models/            # Eloquent Models
│   ├── database/
│   │   ├── migrations/        # Database migrations
│   │   └── seeders/           # Database seeders
│   ├── routes/
│   │   └── api.php            # API routes
│   └── ...
├── src/                        # React Frontend
│   ├── app/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   └── routes.tsx         # Route definitions
│   ├── services/
│   │   └── api.ts             # API service layer
│   ├── contexts/
│   │   └── AuthContext.tsx    # Authentication context
│   └── ...
├── SETUP_INSTRUCTIONS.md       # Setup guide
├── IMPLEMENTATION_GUIDE.md     # Implementation details
├── setup-backend.bat           # Backend setup script
└── setup-frontend.bat          # Frontend setup script
```

## 🌐 API Endpoints

### Public Endpoints
```
POST   /api/register          - User registration
POST   /api/login             - User login
GET    /api/jobs              - List all jobs
GET    /api/jobs/{id}         - Get job details
GET    /api/categories        - List categories
GET    /api/statistics        - Platform statistics
```

### Protected Endpoints
```
POST   /api/logout                        - Logout
GET    /api/me                            - Get current user
POST   /api/jobs/{id}/apply               - Apply for job
GET    /api/applications                  - User's applications
POST   /api/jobs/{id}/save                - Save/bookmark job
GET    /api/saved-jobs                    - Saved jobs
```

### Employer Endpoints
```
POST   /api/employer/jobs                 - Create job
GET    /api/employer/jobs                 - List employer's jobs
PUT    /api/employer/jobs/{id}            - Update job
DELETE /api/employer/jobs/{id}            - Delete job
GET    /api/employer/jobs/{id}/applicants - View applicants
```

### Admin Endpoints
```
GET    /api/admin/dashboard               - Admin statistics
GET    /api/admin/users                   - List all users
GET    /api/admin/companies/pending       - Pending companies
POST   /api/admin/companies/{id}/approve  - Approve company
POST   /api/admin/companies/{id}/reject   - Reject company
GET    /api/admin/activity-logs           - Activity logs
```

## 🗄️ Database Schema

The application uses the following main tables:

- **users** - User accounts (all roles)
- **companies** - Company profiles with approval status
- **categories** - Job categories
- **jobs** - Job postings
- **applications** - Job applications with resume
- **saved_jobs** - Bookmarked jobs
- **notifications** - User notifications
- **activity_logs** - System activity tracking
- **career_articles** - Career advice content

## 🧪 Testing

### Test the Application

1. **Public Pages**
   - Visit `http://localhost:5173`
   - Browse jobs and categories
   - View job details

2. **Job Seeker Flow**
   - Register as job seeker
   - Browse and search jobs
   - Apply for jobs
   - Track applications

3. **Employer Flow**
   - Register as employer
   - Wait for admin approval
   - Post jobs after approval
   - Manage applicants

4. **Admin Flow**
   - Login as admin
   - Approve pending companies
   - Manage users and jobs
   - View activity logs

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error**
- Ensure MySQL is running in XAMPP
- Verify database credentials in `.env`
- Check if database `job_listing_db` exists

**CORS Errors**
- Verify `config/cors.php` configuration
- Restart Laravel server
- Clear config cache: `php artisan config:clear`

**Port Already in Use**
```bash
# Backend - use different port
php artisan serve --port=8001

# Frontend - use different port
npm run dev -- --port 3000
```

See [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) for more troubleshooting tips.

## 🚀 Deployment

### Backend (Laravel)
1. Set `APP_ENV=production` in `.env`
2. Set `APP_DEBUG=false`
3. Run optimization commands
4. Deploy to hosting (AWS, DigitalOcean, etc.)
5. Set up proper database
6. Configure file storage (S3)
7. Enable HTTPS

### Frontend (React)
1. Build: `npm run build`
2. Deploy `dist/` folder to:
   - Netlify
   - Vercel
   - AWS S3 + CloudFront
   - Your web server

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions:
- Check [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)
- Review [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
- Open an issue on GitHub

## 🎯 Roadmap

- [ ] Email verification
- [ ] Password reset functionality
- [ ] Advanced search filters
- [ ] Job recommendations AI
- [ ] Chat system between employers and candidates
- [ ] Video interview scheduling
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Payment integration for premium listings

## 🙏 Acknowledgments

- Original Figma design: [Job Listing Website Design](https://www.figma.com/design/aH85kxacLOliMDhZQLsUP5/Job-Listing-Website-Design)
- Laravel Framework
- React Community
- TailwindCSS
- Radix UI

---

**Built with ❤️ using Laravel and React**

For detailed setup instructions, see [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)
