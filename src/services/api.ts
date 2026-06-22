import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// API Service Functions
export const authService = {
  register: (data: any) => {
    const isFormData = data instanceof FormData;
    return api.post('/register', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
  },
  login: (email: string, password: string) => api.post('/login', { email, password }),
  logout: () => api.post('/logout'),
  me: () => api.get('/me'),
  updateProfile: (data: any) => api.put('/profile', data),
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/profile/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const jobService = {
  getJobs: (params?: any) => api.get('/jobs', { params }),
  getJob: (id: string) => api.get(`/jobs/${id}`),
  getFeaturedJobs: () => api.get('/jobs/featured'),
  getCategories: () => api.get('/categories'),
  getStatistics: () => api.get('/statistics'),
};

export const applicationService = {
  apply: (jobId: string, data: FormData) => 
    api.post(`/jobs/${jobId}/apply`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getApplications: () => api.get('/applications'),
  getApplication: (id: string) => api.get(`/applications/${id}`),
};

export const savedJobService = {
  toggle: (jobId: string) => api.post(`/jobs/${jobId}/save`),
  getSavedJobs: () => api.get('/saved-jobs'),
};

export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllAsRead: () => api.post('/notifications/read-all'),
};

export const employerService = {
  getDashboard: () => api.get('/employer/dashboard'),
  getMyJobs: () => api.get('/employer/jobs'),
  createJob: (data: any) => api.post('/employer/jobs', data),
  updateJob: (id: string, data: any) => api.put(`/employer/jobs/${id}`, data),
  deleteJob: (id: string) => api.delete(`/employer/jobs/${id}`),
  getJobApplicants: (jobId: string) => api.get(`/employer/jobs/${jobId}/applicants`),
  updateApplicationStatus: (id: string, data: any) => 
    api.put(`/employer/applications/${id}/status`, data),
  updateCompanyProfile: (data: any) => api.put('/employer/profile', data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: any) => api.get('/admin/users', { params }),
  updateUserStatus: (id: string, status: string) => 
    api.put(`/admin/users/${id}/status`, { status }),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getPendingCompanies: () => api.get('/admin/companies/pending'),
  approveCompany: (id: string) => api.post(`/admin/companies/${id}/approve`),
  rejectCompany: (id: string, reason: string) => 
    api.post(`/admin/companies/${id}/reject`, { reason }),
  getAllJobs: (params?: any) => api.get('/admin/jobs', { params }),
  deleteJob: (id: string) => api.delete(`/admin/jobs/${id}`),
  getActivityLogs: () => api.get('/admin/activity-logs'),
};
