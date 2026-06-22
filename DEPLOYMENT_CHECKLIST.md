# 🚀 Production Deployment Checklist

## Pre-Deployment Checklist

### Backend (Laravel) Preparation

- [ ] **Environment Configuration**
  ```env
  APP_ENV=production
  APP_DEBUG=false
  APP_URL=https://yourdomain.com
  ```

- [ ] **Database Configuration**
  - [ ] Set up production database
  - [ ] Update database credentials
  - [ ] Test database connection
  - [ ] Run migrations on production database
  - [ ] Seed initial data (categories, admin user)

- [ ] **Security**
  - [ ] Generate new APP_KEY
  - [ ] Update SANCTUM_STATEFUL_DOMAINS
  - [ ] Configure CORS for production domain
  - [ ] Set secure session settings
  - [ ] Enable HTTPS only
  - [ ] Set secure cookie settings

- [ ] **Optimization**
  ```bash
  composer install --optimize-autoloader --no-dev
  php artisan config:cache
  php artisan route:cache
  php artisan view:cache
  php artisan optimize
  ```

- [ ] **File Storage**
  - [ ] Configure AWS S3 or similar for file uploads
  - [ ] Update filesystem configuration
  - [ ] Test file upload functionality
  - [ ] Set proper file permissions

- [ ] **Email Configuration**
  - [ ] Configure SMTP settings
  - [ ] Test email sending
  - [ ] Set up email templates

- [ ] **Queue Configuration**
  - [ ] Set up queue driver (Redis/Database)
  - [ ] Configure queue workers
  - [ ] Set up supervisor for queue workers

- [ ] **Logging & Monitoring**
  - [ ] Configure logging channels
  - [ ] Set up error tracking (Sentry, Bugsnag)
  - [ ] Configure application monitoring
  - [ ] Set up database query logging

### Frontend (React) Preparation

- [ ] **Environment Variables**
  ```env
  VITE_API_URL=https://api.yourdomain.com/api
  ```

- [ ] **Build Optimization**
  ```bash
  npm run build
  ```

- [ ] **Testing**
  - [ ] Test all pages load correctly
  - [ ] Test API integration
  - [ ] Test authentication flow
  - [ ] Test file uploads
  - [ ] Test responsive design
  - [ ] Cross-browser testing

- [ ] **Performance**
  - [ ] Optimize images
  - [ ] Enable code splitting
  - [ ] Configure CDN
  - [ ] Enable gzip compression
  - [ ] Set up caching headers

## Deployment Steps

### Backend Deployment

#### Option 1: Shared Hosting (cPanel)

1. **Upload Files**
   - [ ] Upload Laravel files to server
   - [ ] Move `public` folder contents to `public_html`
   - [ ] Update `index.php` paths

2. **Configuration**
   - [ ] Create `.env` file with production settings
   - [ ] Set proper file permissions (755 for folders, 644 for files)
   - [ ] Set storage and cache folders to 775

3. **Database**
   - [ ] Create production database
   - [ ] Import database or run migrations
   - [ ] Seed initial data

4. **Composer**
   ```bash
   composer install --optimize-autoloader --no-dev
   ```

#### Option 2: VPS (DigitalOcean, AWS, etc.)

1. **Server Setup**
   - [ ] Install PHP 8.1+
   - [ ] Install MySQL/PostgreSQL
   - [ ] Install Composer
   - [ ] Install Nginx/Apache
   - [ ] Configure web server

2. **Deploy Application**
   ```bash
   git clone <repository>
   cd backend
   composer install --optimize-autoloader --no-dev
   php artisan migrate --force
   php artisan db:seed --force
   php artisan storage:link
   php artisan optimize
   ```

3. **Configure Web Server**
   - [ ] Set document root to `public` folder
   - [ ] Configure SSL certificate
   - [ ] Set up domain/subdomain
   - [ ] Configure firewall

4. **Process Management**
   - [ ] Set up supervisor for queue workers
   - [ ] Configure cron jobs for scheduled tasks
   ```cron
   * * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
   ```

### Frontend Deployment

#### Option 1: Netlify

1. **Build Settings**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

2. **Environment Variables**
   - [ ] Add `VITE_API_URL` in Netlify dashboard

3. **Deploy**
   - [ ] Connect GitHub repository
   - [ ] Configure build settings
   - [ ] Deploy

#### Option 2: Vercel

1. **Build Settings**
   ```
   Framework Preset: Vite
   Build Command: npm run build
   Output Directory: dist
   ```

2. **Environment Variables**
   - [ ] Add `VITE_API_URL` in Vercel dashboard

3. **Deploy**
   - [ ] Import project from Git
   - [ ] Configure settings
   - [ ] Deploy

#### Option 3: AWS S3 + CloudFront

1. **S3 Setup**
   - [ ] Create S3 bucket
   - [ ] Enable static website hosting
   - [ ] Upload `dist` folder contents
   - [ ] Configure bucket policy

2. **CloudFront Setup**
   - [ ] Create CloudFront distribution
   - [ ] Configure origin (S3 bucket)
   - [ ] Set up SSL certificate
   - [ ] Configure caching

3. **Deploy**
   ```bash
   npm run build
   aws s3 sync dist/ s3://your-bucket-name --delete
   aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
   ```

## Post-Deployment Checklist

### Testing

- [ ] **Functionality Testing**
  - [ ] User registration works
  - [ ] User login works
  - [ ] Job seeker can browse jobs
  - [ ] Job seeker can apply for jobs
  - [ ] Employer registration works
  - [ ] Admin can approve companies
  - [ ] Employer can post jobs
  - [ ] File uploads work
  - [ ] Notifications work
  - [ ] Email sending works

- [ ] **Security Testing**
  - [ ] HTTPS is enforced
  - [ ] CSRF protection works
  - [ ] Authentication works correctly
  - [ ] Authorization checks work
  - [ ] File upload validation works
  - [ ] SQL injection protection
  - [ ] XSS protection

- [ ] **Performance Testing**
  - [ ] Page load times are acceptable
  - [ ] API response times are good
  - [ ] Database queries are optimized
  - [ ] Images are optimized
  - [ ] Caching works correctly

### Monitoring Setup

- [ ] **Application Monitoring**
  - [ ] Set up uptime monitoring
  - [ ] Configure error tracking
  - [ ] Set up performance monitoring
  - [ ] Configure log aggregation

- [ ] **Alerts**
  - [ ] Set up downtime alerts
  - [ ] Configure error rate alerts
  - [ ] Set up performance alerts
  - [ ] Configure security alerts

### Backup Setup

- [ ] **Database Backups**
  - [ ] Configure automated daily backups
  - [ ] Test backup restoration
  - [ ] Set up off-site backup storage

- [ ] **File Backups**
  - [ ] Configure automated file backups
  - [ ] Back up uploaded files (resumes, logos)
  - [ ] Test file restoration

### Documentation

- [ ] **Update Documentation**
  - [ ] Document deployment process
  - [ ] Update API documentation
  - [ ] Document environment variables
  - [ ] Create runbook for common issues

- [ ] **Team Training**
  - [ ] Train team on production access
  - [ ] Document emergency procedures
  - [ ] Share monitoring dashboard access

## Maintenance Checklist

### Daily
- [ ] Check error logs
- [ ] Monitor application performance
- [ ] Check uptime status

### Weekly
- [ ] Review activity logs
- [ ] Check database performance
- [ ] Review security logs
- [ ] Monitor disk space

### Monthly
- [ ] Update dependencies
- [ ] Review and optimize database
- [ ] Check SSL certificate expiry
- [ ] Review backup integrity
- [ ] Security audit

### Quarterly
- [ ] Performance optimization review
- [ ] Security vulnerability scan
- [ ] Disaster recovery drill
- [ ] Review and update documentation

## Rollback Plan

In case of deployment issues:

1. **Backend Rollback**
   ```bash
   git checkout <previous-commit>
   composer install
   php artisan migrate:rollback
   php artisan optimize
   ```

2. **Frontend Rollback**
   - Revert to previous deployment in hosting platform
   - Or deploy previous build from Git

3. **Database Rollback**
   - Restore from latest backup
   - Run necessary migrations

## Emergency Contacts

- [ ] DevOps Team: _________________
- [ ] Database Admin: _________________
- [ ] Security Team: _________________
- [ ] Hosting Support: _________________

## Production URLs

- [ ] Frontend: https://________________
- [ ] Backend API: https://________________
- [ ] Admin Panel: https://________________
- [ ] Monitoring Dashboard: https://________________

## Credentials Storage

- [ ] Store production credentials in secure vault
- [ ] Document credential rotation policy
- [ ] Set up 2FA for critical accounts

---

## Final Sign-off

- [ ] Technical Lead Approval: _________________ Date: _______
- [ ] Security Review: _________________ Date: _______
- [ ] QA Sign-off: _________________ Date: _______
- [ ] Product Owner Approval: _________________ Date: _______

**Deployment Date:** _________________
**Deployed By:** _________________
**Version:** _________________

---

**Note:** This checklist should be customized based on your specific infrastructure and requirements.
