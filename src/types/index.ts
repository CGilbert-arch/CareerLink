// User Types
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'employer' | 'seeker';
  status: 'active' | 'inactive' | 'suspended';
  phone?: string;
  bio?: string;
  location?: string;
  avatar?: string;
  resume?: string;
  skills?: string[];
  profile_completion?: number;
  company?: Company;
  created_at?: string;
  updated_at?: string;
}

// Company Types
export interface Company {
  id: number;
  user_id: number;
  company_name: string;
  company_email: string;
  company_phone?: string;
  website?: string;
  industry?: string;
  company_size?: string;
  description?: string;
  logo?: string;
  location?: string;
  address?: string;
  approval_status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
  approved_at?: string;
  approved_by?: number;
  created_at?: string;
  updated_at?: string;
}

// Job Types
export interface Job {
  id: number;
  company_id: number;
  category_id: number;
  title: string;
  slug: string;
  description: string;
  requirements?: string[];
  responsibilities?: string[];
  location: string;
  employment_type: 'full-time' | 'part-time' | 'contract' | 'remote' | 'internship';
  salary_min?: string;
  salary_max?: string;
  salary_currency?: string;
  experience_level: 'entry' | 'mid' | 'senior' | 'lead';
  deadline?: string;
  status: 'active' | 'closed' | 'draft';
  views?: number;
  benefits?: string[];
  company?: Company;
  category?: Category;
  created_at?: string;
  updated_at?: string;
  postedDate?: string; // For display
  salary?: string; // For display
}

// Category Types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  is_active: boolean;
  jobs_count?: number;
  count?: number; // For display
  created_at?: string;
  updated_at?: string;
}

// Application Types
export interface Application {
  id: number;
  job_id: number;
  user_id: number;
  resume: string;
  cover_letter?: string;
  status: 'pending' | 'under_review' | 'interview' | 'accepted' | 'rejected';
  notes?: string;
  reviewed_at?: string;
  reviewed_by?: number;
  job?: Job;
  user?: User;
  created_at?: string;
  updated_at?: string;
}

// Notification Types
export interface Notification {
  id: number;
  user_id: number;
  type: string;
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  read_at?: string;
  created_at?: string;
  updated_at?: string;
}

// Activity Log Types
export interface ActivityLog {
  id: number;
  user_id?: number;
  action: string;
  model_type?: string;
  model_id?: number;
  description: string;
  properties?: any;
  ip_address?: string;
  user_agent?: string;
  user?: User;
  created_at?: string;
  updated_at?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
}

// Statistics Types
export interface Statistics {
  total_jobs: number;
  total_companies: number;
  total_applicants: number;
  total_users?: number;
  active_jobs?: number;
  pending_companies?: number;
  approved_companies?: number;
  total_applications?: number;
  pending_applications?: number;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: 'seeker' | 'employer';
  company_name?: string;
  company_email?: string;
  company_phone?: string;
  industry?: string;
  website?: string;
}

export interface JobFormData {
  title: string;
  category_id: number;
  description: string;
  requirements?: string[];
  responsibilities?: string[];
  location: string;
  employment_type: 'full-time' | 'part-time' | 'contract' | 'remote' | 'internship';
  salary_min?: number;
  salary_max?: number;
  experience_level: 'entry' | 'mid' | 'senior' | 'lead';
  deadline?: string;
  benefits?: string[];
}

export interface ApplicationFormData {
  resume: File;
  cover_letter?: string;
}

// Filter Types
export interface JobFilters {
  search?: string;
  location?: string;
  category?: string;
  employment_type?: string;
  experience_level?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}
