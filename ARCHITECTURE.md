# 🏗️ System Architecture - Job Listing Website

## 📊 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                    (React + TypeScript)                         │
│                    http://localhost:5173                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP/HTTPS Requests
                         │ (Axios + Bearer Token)
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      API GATEWAY                                │
│                   (Laravel Sanctum)                             │
│                  http://localhost:8000/api                      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Authentication & Authorization
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                   BUSINESS LOGIC LAYER                          │
│                  (Laravel Controllers)                          │
│  ┌──────────────┬──────────────┬──────────────┬──────────────┐ │
│  │    Auth      │     Job      │  Application │    Admin     │ │
│  │ Controller   │  Controller  │  Controller  │  Controller  │ │
│  └──────────────┴──────────────┴──────────────┴──────────────┘ │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Eloquent ORM
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                     DATA ACCESS LAYER                           │
│                    (Eloquent Models)                            │
│  ┌─────┬─────────┬─────┬─────────────┬──────────┬──────────┐  │
│  │User │ Company │ Job │ Application │ Category │ Activity │  │
│  │     │         │     │             │          │   Log    │  │
│  └─────┴─────────┴─────┴─────────────┴──────────┴──────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ SQL Queries
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      DATABASE LAYER                             │
│                    (MySQL via XAMPP)                            │
│                   Database: job_listing_db                      │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Request Flow

### 1. User Registration Flow

```
User (Browser)
    │
    │ 1. Fill registration form
    │    (name, email, password, role)
    │
    ▼
React Component (Register.tsx)
    │
    │ 2. Submit form data
    │
    ▼
Auth Context (AuthContext.tsx)
    │
    │ 3. Call register function
    │
    ▼
API Service (api.ts)
    │
    │ 4. POST /api/register
    │    Headers: { Content-Type: application/json }
    │    Body: { name, email, password, role, ... }
    │
    ▼
Laravel API (AuthController@register)
    │
    │ 5. Validate input
    │ 6. Hash password
    │ 7. Create user record
    │ 8. Create company record (if employer)
    │ 9. Log activity
    │ 10. Generate Sanctum token
    │
    ▼
MySQL Database
    │
    │ 11. INSERT INTO users
    │ 12. INSERT INTO companies (if employer)
    │ 13. INSERT INTO activity_logs
    │
    ▼
Response
    │
    │ 14. Return { user, token }
    │
    ▼
Frontend
    │
    │ 15. Store token in localStorage
    │ 16. Update auth context
    │ 17. Redirect to dashboard
    │
    ▼
User Dashboard
```

### 2. Job Application Flow

```
Job Seeker
    │
    │ 1. Browse jobs
    │
    ▼
Job Listings Page
    │
    │ 2. Click "Apply"
    │
    ▼
Job Application Form
    │
    │ 3. Upload resume
    │ 4. Write cover letter
    │ 5. Submit
    │
    ▼
API Service
    │
    │ 6. POST /api/jobs/{id}/apply
    │    Headers: { 
    │      Authorization: Bearer {token},
    │      Content-Type: multipart/form-data
    │    }
    │    Body: FormData { resume, cover_letter }
    │
    ▼
Laravel API (ApplicationController@store)
    │
    │ 7. Authenticate user
    │ 8. Validate file (PDF/DOC, max 5MB)
    │ 9. Check if already applied
    │ 10. Store resume file
    │ 11. Create application record
    │ 12. Create notification for employer
    │ 13. Log activity
    │
    ▼
MySQL Database
    │
    │ 14. INSERT INTO applications
    │ 15. INSERT INTO notifications
    │ 16. INSERT INTO activity_logs
    │
    ▼
File System
    │
    │ 17. Save resume to storage/app/public/resumes/
    │
    ▼
Response
    │
    │ 18. Return success message
    │
    ▼
Frontend
    │
    │ 19. Show success notification
    │ 20. Redirect to applications page
    │
    ▼
Job Seeker Dashboard
    │
    │ 21. Display application status
```

### 3. Company Approval Flow

```
Employer Registration
    │
    │ 1. Register with company details
    │
    ▼
Database
    │
    │ 2. Company status = "pending"
    │
    ▼
Admin Dashboard
    │
    │ 3. Admin views pending companies
    │
    ▼
Admin Review
    │
    ├─── Approve ───┐
    │               │
    │               ▼
    │           POST /api/admin/companies/{id}/approve
    │               │
    │               ▼
    │           Update company.approval_status = "approved"
    │           Set approved_at = now()
    │           Set approved_by = admin_id
    │               │
    │               ▼
    │           Create notification for employer
    │               │
    │               ▼
    │           Employer can now post jobs
    │
    └─── Reject ───┐
                   │
                   ▼
               POST /api/admin/companies/{id}/reject
                   │
                   ▼
               Update company.approval_status = "rejected"
               Set rejection_reason
                   │
                   ▼
               Create notification for employer
                   │
                   ▼
               Employer cannot post jobs
```

## 🗄️ Database Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE SCHEMA                         │
│                      (job_listing_db)                           │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│    users     │         │  companies   │         │  categories  │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ id (PK)      │◄───┐    │ id (PK)      │         │ id (PK)      │
│ name         │    │    │ user_id (FK) │◄────────│ name         │
│ email        │    └────┤ company_name │         │ slug         │
│ password     │         │ approval_    │         │ description  │
│ role         │         │   status     │         │ is_active    │
│ status       │         │ approved_by  │         └──────────────┘
│ phone        │         │   (FK)       │                │
│ location     │         └──────────────┘                │
│ resume       │                │                        │
│ skills       │                │                        │
└──────────────┘                │                        │
       │                        │                        │
       │                        │                        │
       │                        ▼                        │
       │              ┌──────────────┐                   │
       │              │     jobs     │◄──────────────────┘
       │              ├──────────────┤
       │              │ id (PK)      │
       │              │ company_id   │
       │              │   (FK)       │
       │              │ category_id  │
       │              │   (FK)       │
       │              │ title        │
       │              │ description  │
       │              │ location     │
       │              │ salary_min   │
       │              │ salary_max   │
       │              │ status       │
       │              │ views        │
       │              └──────────────┘
       │                     │
       │                     │
       │                     ▼
       │           ┌──────────────┐
       └──────────►│ applications │
                   ├──────────────┤
                   │ id (PK)      │
                   │ job_id (FK)  │
                   │ user_id (FK) │
                   │ resume       │
                   │ cover_letter │
                   │ status       │
                   │ reviewed_at  │
                   │ reviewed_by  │
                   │   (FK)       │
                   └──────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│  saved_jobs  │         │notifications │         │activity_logs │
├──────────────┤         ├──────────────┤         ├──────────────┤
│ id (PK)      │         │ id (PK)      │         │ id (PK)      │
│ user_id (FK) │         │ user_id (FK) │         │ user_id (FK) │
│ job_id (FK)  │         │ type         │         │ action       │
│ created_at   │         │ title        │         │ description  │
└──────────────┘         │ message      │         │ model_type   │
                         │ is_read      │         │ model_id     │
                         │ read_at      │         │ ip_address   │
                         └──────────────┘         │ created_at   │
                                                  └──────────────┘
```

## 🔐 Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                          │
└─────────────────────────────────────────────────────────────────┘

User Login
    │
    │ POST /api/login
    │ { email, password }
    │
    ▼
AuthController@login
    │
    ├─ Validate credentials
    │
    ├─ Check user status (active/suspended)
    │
    ├─ Check employer approval (if employer)
    │
    ├─ Generate Sanctum token
    │
    └─ Log activity
    │
    ▼
Response: { user, token }
    │
    ▼
Frontend stores token
    │
    ▼
Subsequent requests include:
    │
    │ Headers: {
    │   Authorization: Bearer {token}
    │ }
    │
    ▼
Laravel Sanctum Middleware
    │
    ├─ Validate token
    │
    ├─ Load user
    │
    ├─ Check permissions
    │
    └─ Allow/Deny request
```

## 🎭 Role-Based Access Control

```
┌─────────────────────────────────────────────────────────────────┐
│                    ROLE PERMISSIONS                             │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    ADMIN     │
├──────────────┤
│ ✓ All access │
│ ✓ Approve    │
│   companies  │
│ ✓ Manage     │
│   users      │
│ ✓ Manage     │
│   jobs       │
│ ✓ View logs  │
│ ✓ Statistics │
└──────────────┘

┌──────────────┐
│   EMPLOYER   │
├──────────────┤
│ ✓ Post jobs  │
│   (if        │
│   approved)  │
│ ✓ Edit jobs  │
│ ✓ Delete     │
│   jobs       │
│ ✓ View       │
│   applicants │
│ ✓ Update     │
│   status     │
│ ✓ Download   │
│   resumes    │
└──────────────┘

┌──────────────┐
│  JOB SEEKER  │
├──────────────┤
│ ✓ Browse     │
│   jobs       │
│ ✓ Apply for  │
│   jobs       │
│ ✓ Save jobs  │
│ ✓ Track      │
│   applications│
│ ✓ Update     │
│   profile    │
│ ✓ Upload     │
│   resume     │
└──────────────┘
```

## 📁 File Storage Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    FILE STORAGE STRUCTURE                       │
└─────────────────────────────────────────────────────────────────┘

storage/
└── app/
    └── public/
        ├── resumes/
        │   ├── {user_id}_{job_id}_{timestamp}.pdf
        │   ├── {user_id}_{job_id}_{timestamp}.doc
        │   └── ...
        │
        ├── avatars/
        │   ├── {user_id}_{timestamp}.jpg
        │   └── ...
        │
        └── logos/
            ├── {company_id}_{timestamp}.png
            └── ...

Accessible via: http://localhost:8000/storage/resumes/...
```

## 🔔 Notification System

```
┌─────────────────────────────────────────────────────────────────┐
│                   NOTIFICATION TRIGGERS                         │
└─────────────────────────────────────────────────────────────────┘

Event                          │ Recipient      │ Type
───────────────────────────────┼────────────────┼──────────────────
New Application                │ Employer       │ new_application
Application Status Updated     │ Job Seeker     │ status_updated
Company Approved               │ Employer       │ company_approved
Company Rejected               │ Employer       │ company_rejected
New Job Posted                 │ Matching Users │ new_job
Job Deadline Approaching       │ Job Seeker     │ deadline_reminder
```

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      COMPLETE DATA FLOW                         │
└─────────────────────────────────────────────────────────────────┘

Browser
   │
   │ User Actions
   │
   ▼
React Components
   │
   │ State Management
   │
   ▼
Auth Context / State
   │
   │ API Calls
   │
   ▼
API Service Layer (axios)
   │
   │ HTTP Requests + Token
   │
   ▼
Laravel Routes (api.php)
   │
   │ Route Matching
   │
   ▼
Sanctum Middleware
   │
   │ Authentication
   │
   ▼
Controllers
   │
   │ Business Logic
   │
   ▼
Models (Eloquent)
   │
   │ ORM Queries
   │
   ▼
MySQL Database
   │
   │ Data Storage
   │
   ▼
Response
   │
   │ JSON Data
   │
   ▼
Frontend
   │
   │ UI Update
   │
   ▼
User Interface
```

## 🔄 State Management

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND STATE FLOW                          │
└─────────────────────────────────────────────────────────────────┘

AuthContext
   │
   ├─ user: User | null
   ├─ loading: boolean
   ├─ isAuthenticated: boolean
   ├─ isAdmin: boolean
   ├─ isEmployer: boolean
   └─ isSeeker: boolean
   │
   ▼
Component State
   │
   ├─ Local state (useState)
   ├─ Form data
   ├─ Loading states
   └─ Error states
   │
   ▼
API Calls
   │
   ├─ Fetch data
   ├─ Submit forms
   └─ Update records
   │
   ▼
State Updates
   │
   └─ Re-render components
```

## 🛡️ Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY ARCHITECTURE                      │
└─────────────────────────────────────────────────────────────────┘

Layer 1: Frontend
   │
   ├─ Input validation
   ├─ XSS prevention (React escaping)
   └─ Client-side authorization checks
   │
   ▼
Layer 2: Network
   │
   ├─ HTTPS (production)
   ├─ CORS configuration
   └─ Token-based auth
   │
   ▼
Layer 3: API Gateway
   │
   ├─ Laravel Sanctum
   ├─ CSRF protection
   └─ Rate limiting
   │
   ▼
Layer 4: Application
   │
   ├─ Input validation
   ├─ Authorization middleware
   ├─ Role-based access control
   └─ File upload validation
   │
   ▼
Layer 5: Database
   │
   ├─ Eloquent ORM (SQL injection prevention)
   ├─ Password hashing
   └─ Prepared statements
   │
   ▼
Layer 6: Logging
   │
   └─ Activity logs for audit trail
```

## 📈 Scalability Considerations

```
Current Architecture (Development)
   │
   ├─ Single server
   ├─ File-based sessions
   ├─ Local file storage
   └─ Direct database connection
   │
   ▼
Production Scaling Options
   │
   ├─ Load Balancer
   │   └─ Multiple app servers
   │
   ├─ Database
   │   ├─ Master-slave replication
   │   └─ Connection pooling
   │
   ├─ Cache Layer
   │   ├─ Redis for sessions
   │   └─ Redis for cache
   │
   ├─ File Storage
   │   └─ AWS S3 / Cloud storage
   │
   ├─ Queue System
   │   └─ Redis/Database queues
   │
   └─ CDN
       └─ Static assets
```

---

**This architecture supports:**
- ✅ Scalability
- ✅ Security
- ✅ Maintainability
- ✅ Performance
- ✅ Reliability

**For more details, see:**
- [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) - Code details
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - Feature overview
- [backend/README.md](backend/README.md) - API documentation
