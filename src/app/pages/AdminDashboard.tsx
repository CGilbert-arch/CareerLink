import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Users, Briefcase, Building2, TrendingUp, Activity, AlertCircle,
  Eye, Trash2, Search, CheckCircle, X, BarChart2, FileText,
  Download, LogOut, ChevronRight, Shield,
} from 'lucide-react';
import { adminService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

interface StatCard {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

interface ActivityEntry {
  id: number;
  action: string;
  user: string;
  time: string;
  type: 'user' | 'job' | 'company' | 'application';
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  status: string;
}

interface JobRow {
  id: string;
  title: string;
  company?: { name: string };
  created_at: string;
  applications_count?: number;
  status: string;
}

interface PendingCompany {
  id: string;
  name: string;
  email?: string;
  industry?: string;
  location?: string;
  description?: string;
  created_at: string;
  // New fields
  company_phone?: string;
  website?: string;
  tpin?: string;
  registration_certificate?: string;
  owner_name?: string;
  owner_email?: string;
}

interface RecentReport {
  id: number;
  name: string;
  generatedAt: string;
  filename: string;
}

// ─── CSV Generation ───────────────────────────────────────────────────────────

const zambianNames = [
  'Chanda Mwale', 'Mutale Banda', 'Natasha Phiri', 'Bwalya Tembo', 'Mwansa Lungu',
  'Chilufya Mulenga', 'Kapambwe Zulu', 'Thandiwe Nkonde', 'Mubanga Chipimo', 'Lombe Musonda',
  'Kasonde Chisanga', 'Mwila Kabwe', 'Namukolo Siame', 'Chisomo Mvula', 'Kondwani Phiri',
];

const zambianCompanies = [
  'Zamtel', 'MTN Zambia', 'Zanaco', 'First National Bank Zambia', 'Airtel Zambia',
  'Zambia National Commercial Bank', 'Shoprite Zambia', 'Pick n Pay Zambia',
  'Lafarge Zambia', 'Zambia Sugar', 'Konkola Copper Mines', 'Mopani Copper Mines',
  'Zambia Breweries', 'Standard Chartered Zambia', 'Stanbic Bank Zambia',
];

const zambianCities = ['Lusaka', 'Ndola', 'Kitwe', 'Livingstone', 'Kabwe', 'Chipata', 'Solwezi', 'Kasama'];

const jobTitles = [
  'Software Engineer', 'Data Analyst', 'Marketing Manager', 'Accountant', 'HR Officer',
  'Sales Representative', 'Project Manager', 'Network Engineer', 'Business Analyst', 'Operations Manager',
];

const jobCategories = ['Technology', 'Finance', 'Marketing', 'Engineering', 'Healthcare', 'Education', 'Mining', 'Agriculture'];

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function randomDate(daysBack = 180) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d.toISOString().split('T')[0];
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateCSV(reportType: string): void {
  let headers: string[] = [];
  let rows: string[][] = [];
  let filename = '';

  if (reportType === 'user-activity') {
    headers = ['Name', 'Email', 'Role', 'City', 'Registration Date', 'Last Login', 'Applications Submitted', 'Status'];
    rows = Array.from({ length: 30 }, (_, i) => {
      const name = pick(zambianNames);
      const role = i % 4 === 0 ? 'employer' : 'seeker';
      return [
        name,
        `${name.split(' ')[0].toLowerCase()}${i + 1}@gmail.com`,
        role,
        pick(zambianCities),
        randomDate(365),
        randomDate(30),
        String(Math.floor(Math.random() * 15)),
        Math.random() > 0.1 ? 'active' : 'suspended',
      ];
    });
    filename = `user-activity-report-${todayStr()}.csv`;
  } else if (reportType === 'job-listings') {
    headers = ['Job Title', 'Company', 'Category', 'City', 'Salary (ZMW)', 'Posted Date', 'Views', 'Applications', 'Status'];
    rows = Array.from({ length: 25 }, () => [
      pick(jobTitles),
      pick(zambianCompanies),
      pick(jobCategories),
      pick(zambianCities),
      String(Math.floor(Math.random() * 15000 + 5000) * 100),
      randomDate(90),
      String(Math.floor(Math.random() * 500 + 20)),
      String(Math.floor(Math.random() * 50 + 1)),
      Math.random() > 0.2 ? 'active' : 'closed',
    ]);
    filename = `job-listings-report-${todayStr()}.csv`;
  } else if (reportType === 'company-performance') {
    headers = ['Company', 'Industry', 'City', 'Approval Date', 'Jobs Posted', 'Total Applications', 'Hired', 'Status'];
    rows = Array.from({ length: 20 }, () => {
      const jobs = Math.floor(Math.random() * 20 + 1);
      const apps = jobs * Math.floor(Math.random() * 15 + 3);
      return [
        pick(zambianCompanies),
        pick(jobCategories),
        pick(zambianCities),
        randomDate(365),
        String(jobs),
        String(apps),
        String(Math.floor(apps * 0.1)),
        Math.random() > 0.15 ? 'approved' : 'pending',
      ];
    });
    filename = `company-performance-report-${todayStr()}.csv`;
  } else {
    headers = ['Applicant', 'Email', 'Job Title', 'Company', 'Applied Date', 'Status', 'Salary Expectation (ZMW)'];
    const statuses = ['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'];
    rows = Array.from({ length: 40 }, (_, i) => {
      const name = pick(zambianNames);
      return [
        name,
        `${name.split(' ')[0].toLowerCase()}${i + 1}@gmail.com`,
        pick(jobTitles),
        pick(zambianCompanies),
        randomDate(60),
        pick(statuses),
        String(Math.floor(Math.random() * 10000 + 4000) * 100),
      ];
    });
    filename = `applications-report-${todayStr()}.csv`;
  }

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ─── Sidebar Nav Items ────────────────────────────────────────────────────────

type TabKey = 'overview' | 'users' | 'jobs' | 'companies' | 'analytics' | 'reports';

const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview', icon: <TrendingUp size={18} /> },
  { key: 'users', label: 'Users Management', icon: <Users size={18} /> },
  { key: 'jobs', label: 'Jobs Management', icon: <Briefcase size={18} /> },
  { key: 'companies', label: 'Pending Companies', icon: <Building2 size={18} /> },
  { key: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
  { key: 'reports', label: 'Reports', icon: <FileText size={18} /> },
];

// ─── Toast ────────────────────────────────────────────────────────────────────

interface ToastProps {
  message: string;
  onClose: () => void;
}

function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 bg-green-600 text-white px-5 py-3 rounded-lg shadow-lg animate-fade-in">
      <CheckCircle size={18} />
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 hover:opacity-75">
        <X size={16} />
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (user.role !== "admin") {
      navigate(user.role === "employer" ? "/dashboard/employer" : "/dashboard/seeker");
    }
  }, [user]);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [toast, setToast] = useState<string | null>(null);

  // Overview state
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityEntry[]>([]);

  // Users state
  const [users, setUsers] = useState<UserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(false);

  // Jobs state
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [jobSearch, setJobSearch] = useState('');
  const [jobsLoading, setJobsLoading] = useState(false);

  // Companies state
  const [pendingCompanies, setPendingCompanies] = useState<PendingCompany[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(false);

  // Reports state
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);

  // ── Load overview data ──────────────────────────────────────────────────────
  useEffect(() => {
    adminService.getDashboard()
      .then((res) => setDashboardData(res.data.data?.stats || res.data.data))
      .catch(() => {});
    adminService.getActivityLogs()
      .then((res) => {
        const raw = res.data.data?.data || res.data.data || [];
        setActivityLogs(raw.map((l: any) => ({
          id: l.id,
          action: l.action?.replace(/_/g, ' ') || l.description || '',
          user: l.description || '',
          time: l.created_at ? new Date(l.created_at).toLocaleDateString() : '',
          type: 'user',
        })));
      })
      .catch(() => {});
  }, []);

  // ── Load tab data on switch ─────────────────────────────────────────────────
  useEffect(() => {
    if (activeTab === 'users') {
      setUsersLoading(true);
      adminService.getUsers()
        .then((res) => setUsers(res.data.data?.data || res.data.data || []))
        .catch(() => {})
        .finally(() => setUsersLoading(false));
    }
    if (activeTab === 'jobs') {
      setJobsLoading(true);
      adminService.getAllJobs()
        .then((res) => {
          const raw = res.data.data?.data || res.data.data || [];
          setJobs(raw.map((j: any) => ({ ...j, company: { name: j.company?.company_name || j.company?.name || '—' } })));
        })
        .catch(() => {})
        .finally(() => setJobsLoading(false));
    }
    if (activeTab === 'companies') {
      setCompaniesLoading(true);
      adminService.getPendingCompanies()
        .then((res) => {
          const raw = res.data.data || [];
          setPendingCompanies(raw.map((c: any) => ({
            id: String(c.id),
            name: c.company_name || c.name,
            email: c.company_email || c.email,
            industry: c.industry,
            location: c.city || c.location,
            description: c.description,
            created_at: c.created_at,
            company_phone: c.company_phone,
            website: c.website,
            tpin: c.tpin,
            registration_certificate: c.registration_certificate,
            owner_name: c.user?.name,
            owner_email: c.user?.email,
          })));
        })
        .catch(() => {})
        .finally(() => setCompaniesLoading(false));
    }
  }, [activeTab]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSuspendUser = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await adminService.updateUserStatus(id, newStatus);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: newStatus } : u));
      setToast(`User ${newStatus === 'suspended' ? 'suspended' : 'activated'} successfully.`);
    } catch {
      setToast('Failed to update user status.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await adminService.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setToast('User deleted successfully.');
    } catch {
      setToast('Failed to delete user.');
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!window.confirm('Delete this job listing? This cannot be undone.')) return;
    try {
      await adminService.deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.id !== id));
      setToast('Job deleted successfully.');
    } catch {
      setToast('Failed to delete job.');
    }
  };

  const handleApproveCompany = async (id: string) => {
    try {
      await adminService.approveCompany(id);
      setPendingCompanies((prev) => prev.filter((c) => c.id !== id));
      setToast('Company approved successfully.');
    } catch {
      setToast('Failed to approve company.');
    }
  };

  const handleRejectCompany = async (id: string) => {
    const reason = window.prompt('Reason for rejection (optional):') ?? '';
    try {
      await adminService.rejectCompany(id, reason);
      setPendingCompanies((prev) => prev.filter((c) => c.id !== id));
      setToast('Company rejected.');
    } catch {
      setToast('Failed to reject company.');
    }
  };

  const handleGenerateReport = (type: string, label: string) => {
    generateCSV(type);
    const newReport: RecentReport = {
      id: Date.now(),
      name: label,
      generatedAt: new Date().toLocaleString(),
      filename: `${type}-report-${todayStr()}.csv`,
    };
    setRecentReports((prev) => [newReport, ...prev].slice(0, 10));
    setToast(`"${label}" generated and downloaded.`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // ── Filtered lists ──────────────────────────────────────────────────────────

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase()),
  );

  const filteredJobs = jobs.filter(
    (j) =>
      j.title?.toLowerCase().includes(jobSearch.toLowerCase()) ||
      j.company?.name?.toLowerCase().includes(jobSearch.toLowerCase()),
  );

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const tabLabel = navItems.find((n) => n.key === activeTab)?.label ?? 'Dashboard';

  const stats: StatCard[] = [
    { label: 'Total Users', value: dashboardData?.total_users ?? '—', icon: <Users size={22} />, color: 'bg-blue-500' },
    { label: 'Total Jobs', value: dashboardData?.total_jobs ?? '—', icon: <Briefcase size={22} />, color: 'bg-green-500' },
    { label: 'Companies', value: dashboardData?.total_companies ?? '—', icon: <Building2 size={22} />, color: 'bg-purple-500' },
    { label: 'Applications', value: dashboardData?.total_applications ?? '—', icon: <Activity size={22} />, color: 'bg-orange-500' },
  ];

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Fixed Sidebar ── */}
      <aside className="fixed top-0 left-0 h-full w-64 bg-gray-900 z-50 flex flex-col">
        {/* Branding */}
        <div className="px-6 py-5 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <Shield size={22} className="text-green-400" />
            <span className="text-white font-bold text-lg tracking-tight">CareerLink</span>
          </div>
          <p className="text-gray-400 text-xs mt-1">Admin Panel</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.key
                  ? 'bg-green-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="px-4 py-4 border-t border-gray-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() ?? 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name ?? 'Admin'}</p>
              <p className="text-gray-400 text-xs truncate">{user?.email ?? ''}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white text-sm transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="ml-64 min-h-screen flex flex-col">
        {/* Top header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{tabLabel}</h1>
            <nav className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
              <span>Admin</span>
              <ChevronRight size={12} />
              <span className="text-green-600 font-medium">{tabLabel}</span>
            </nav>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Shield size={15} className="text-green-600" />
            <span>Administrator</span>
          </div>
        </header>

        {/* Tab content */}
        <main className="flex-1 p-8">
          {activeTab === 'overview' && (
            <OverviewTab stats={stats} pendingCount={pendingCompanies.length || (dashboardData?.pending_companies ?? 0)} activityLogs={activityLogs} onGoToCompanies={() => setActiveTab('companies')} />
          )}
          {activeTab === 'users' && (
            <UsersTab
              users={filteredUsers}
              search={userSearch}
              onSearch={setUserSearch}
              loading={usersLoading}
              onSuspend={handleSuspendUser}
              onDelete={handleDeleteUser}
            />
          )}
          {activeTab === 'jobs' && (
            <JobsTab
              jobs={filteredJobs}
              search={jobSearch}
              onSearch={setJobSearch}
              loading={jobsLoading}
              onDelete={handleDeleteJob}
            />
          )}
          {activeTab === 'companies' && (
            <CompaniesTab
              companies={pendingCompanies}
              loading={companiesLoading}
              onApprove={handleApproveCompany}
              onReject={handleRejectCompany}
            />
          )}
          {activeTab === 'analytics' && <AnalyticsTab dashboardData={dashboardData} />}
          {activeTab === 'reports' && (
            <ReportsTab recentReports={recentReports} onGenerate={handleGenerateReport} />
          )}
        </main>
      </div>

      {/* Toast */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({
  stats,
  pendingCount,
  activityLogs,
  onGoToCompanies,
}: {
  stats: StatCard[];
  pendingCount: number;
  activityLogs: ActivityEntry[];
  onGoToCompanies: () => void;
}) {
  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className={`${s.color} text-white p-3 rounded-lg flex-shrink-0`}>{s.icon}</div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending companies alert */}
      {pendingCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-amber-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-800">
              {pendingCount} company {pendingCount === 1 ? 'registration' : 'registrations'} awaiting approval
            </p>
            <p className="text-xs text-amber-600 mt-0.5">Review and approve or reject pending companies.</p>
          </div>
          <button
            onClick={onGoToCompanies}
            className="text-xs font-medium text-amber-700 hover:text-amber-900 underline whitespace-nowrap"
          >
            Review now
          </button>
        </div>
      )}

      {/* Recent activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Activity size={17} className="text-green-600" />
          Recent Activity
        </h2>
        {activityLogs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No recent activity to display.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {activityLogs.slice(0, 12).map((log, idx) => (
              <li key={log.id ?? idx} className="py-3 flex items-start gap-3">
                <span className="mt-0.5 w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800">{log.action}</p>
                  {log.user && <p className="text-xs text-gray-400">{log.user}</p>}
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{log.time}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ─── Users Tab ────────────────────────────────────────────────────────────────

function UsersTab({
  users,
  search,
  onSearch,
  loading,
  onSuspend,
  onDelete,
}: {
  users: UserRow[];
  search: string;
  onSearch: (v: string) => void;
  loading: boolean;
  onSuspend: (id: string, status: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search users…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-sm">Loading users…</div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Name', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-5 py-3 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : u.role === 'employer'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        u.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {u.status ?? 'active'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSuspend(u.id, u.status ?? 'active')}
                          title={u.status === 'suspended' ? 'Activate user' : 'Suspend user'}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => onDelete(u.id)}
                          title="Delete user"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Jobs Tab ─────────────────────────────────────────────────────────────────

function JobsTab({
  jobs,
  search,
  onSearch,
  loading,
  onDelete,
}: {
  jobs: JobRow[];
  search: string;
  onSearch: (v: string) => void;
  loading: boolean;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search jobs…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-sm">Loading jobs…</div>
        ) : jobs.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">No jobs found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Job Title', 'Company', 'Posted', 'Applications', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3 font-medium text-gray-900">{j.title}</td>
                    <td className="px-5 py-3 text-gray-500">{j.company?.name ?? '—'}</td>
                    <td className="px-5 py-3 text-gray-500">
                      {j.created_at ? new Date(j.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3 text-gray-700">{j.applications_count ?? 0}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        j.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : j.status === 'closed'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {j.status ?? 'active'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => onDelete(j.id)}
                        title="Delete job"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Companies Tab ────────────────────────────────────────────────────────────

function CompaniesTab({
  companies,
  loading,
  onApprove,
  onReject,
}: {
  companies: PendingCompany[];
  loading: boolean;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [selected, setSelected] = React.useState<PendingCompany | null>(null);

  const getCertUrl = (path: string) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://127.0.0.1:8000/storage/${path}`;
  };

  const isPdf = (path: string) => path?.toLowerCase().endsWith('.pdf');

  if (selected) {
    const certUrl = selected.registration_certificate ? getCertUrl(selected.registration_certificate) : null;
    return (
      <div>
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6 transition-colors"
        >
          ← Back to pending companies
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Company Details */}
          <div className="space-y-5">
            {/* Header */}
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <div className="flex items-start gap-4 mb-5">
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Building2 size={26} className="text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                  {selected.industry && (
                    <span className="inline-block mt-1 text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">
                      {selected.industry}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  { label: 'Company Email', value: selected.email, icon: '✉' },
                  { label: 'Phone', value: selected.company_phone, icon: '📞' },
                  { label: 'Website', value: selected.website, icon: '🌐', link: true },
                  { label: 'Location', value: selected.location, icon: '📍' },
                  { label: 'TPIN', value: selected.tpin, icon: '🔢' },
                  { label: 'Registered', value: selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-ZM', { day: 'numeric', month: 'long', year: 'numeric' }) : '—', icon: '📅' },
                ].filter(f => f.value).map(({ label, value, icon, link }) => (
                  <div key={label} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                    <span className="text-base w-6 flex-shrink-0">{icon}</span>
                    <div>
                      <div className="text-xs text-gray-400">{label}</div>
                      {link ? (
                        <a href={value as string} target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:underline font-medium break-all">
                          {value}
                        </a>
                      ) : (
                        <div className="text-sm text-gray-800 font-medium break-all">{value}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Owner info */}
            {(selected.owner_name || selected.owner_email) && (
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Account Owner</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-bold text-sm">
                    {selected.owner_name?.charAt(0).toUpperCase() ?? 'U'}
                  </div>
                  <div>
                    {selected.owner_name && <div className="text-sm font-semibold text-gray-900">{selected.owner_name}</div>}
                    {selected.owner_email && <div className="text-xs text-gray-500">{selected.owner_email}</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Description */}
            {selected.description && (
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">About Company</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{selected.description}</p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => { onApprove(selected.id); setSelected(null); }}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                <CheckCircle size={16} /> Approve Company
              </button>
              <button
                onClick={() => { onReject(selected.id); setSelected(null); }}
                className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-3 rounded-xl transition-colors border border-red-200"
              >
                <X size={16} /> Reject
              </button>
            </div>
          </div>

          {/* Certificate Viewer */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4 flex items-center gap-2">
              <FileText size={15} className="text-green-600" />
              ZRA / PACRA Certificate
            </h3>

            {certUrl ? (
              <div className="space-y-3">
                {/* Action buttons */}
                <div className="flex gap-2">
                  <a
                    href={certUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Eye size={14} /> View Full
                  </a>
                  <a
                    href={certUrl}
                    download
                    className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Download size={14} /> Download
                  </a>
                </div>

                {/* Preview */}
                <div className="border border-gray-200 rounded-xl overflow-hidden bg-gray-50" style={{ minHeight: '400px' }}>
                  {isPdf(selected.registration_certificate!) ? (
                    <iframe
                      src={certUrl}
                      className="w-full"
                      style={{ height: '500px' }}
                      title="ZRA/PACRA Certificate"
                    />
                  ) : (
                    <img
                      src={certUrl}
                      alt="ZRA/PACRA Certificate"
                      className="w-full h-auto object-contain max-h-[500px]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <FileText size={40} className="text-gray-200 mb-3" />
                <p className="text-sm font-medium text-gray-500">No certificate uploaded</p>
                <p className="text-xs text-gray-400 mt-1">This company did not upload a ZRA/PACRA certificate.</p>
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 max-w-xs">
                  ⚠ Consider requesting the certificate before approving.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {loading ? (
        <div className="py-16 text-center text-gray-400 text-sm">Loading pending companies…</div>
      ) : companies.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 py-16 text-center">
          <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No pending companies. All caught up!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {companies.map((c) => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Building2 size={20} className="text-green-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 truncate">{c.name}</h3>
                  {c.email && <p className="text-xs text-gray-500 truncate">{c.email}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {c.industry && <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{c.industry}</span>}
                {c.location && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{c.location}</span>}
                {c.tpin && <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full">TPIN: {c.tpin}</span>}
                {c.registration_certificate ? (
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <FileText size={10} /> Certificate ✓
                  </span>
                ) : (
                  <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">No certificate</span>
                )}
              </div>

              {c.owner_name && (
                <p className="text-xs text-gray-500">Owner: <span className="font-medium text-gray-700">{c.owner_name}</span></p>
              )}

              <p className="text-xs text-gray-400">
                Applied: {c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}
              </p>

              <div className="flex gap-2 mt-auto pt-2 border-t border-gray-100">
                <button
                  onClick={() => setSelected(c)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  <Eye size={14} /> Review
                </button>
                <button
                  onClick={() => onApprove(c.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  <CheckCircle size={14} /> Approve
                </button>
                <button
                  onClick={() => onReject(c.id)}
                  className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                  title="Reject"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Analytics Tab ────────────────────────────────────────────────────────────

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const barHeights = [45, 70, 55, 85, 65, 40, 30]; // percentage heights for visual bars

const categoryData = [
  { category: 'Technology', jobs: 48, applications: 312, fillRate: '72%' },
  { category: 'Finance', jobs: 35, applications: 198, fillRate: '65%' },
  { category: 'Marketing', jobs: 27, applications: 145, fillRate: '58%' },
  { category: 'Engineering', jobs: 41, applications: 267, fillRate: '80%' },
  { category: 'Healthcare', jobs: 22, applications: 134, fillRate: '61%' },
  { category: 'Mining', jobs: 18, applications: 89, fillRate: '55%' },
];

const topJobs = [
  { title: 'Senior Software Engineer', company: 'Zamtel', views: 1240, applications: 87 },
  { title: 'Financial Analyst', company: 'Zanaco', views: 980, applications: 64 },
  { title: 'Marketing Manager', company: 'MTN Zambia', views: 870, applications: 52 },
  { title: 'Network Engineer', company: 'Airtel Zambia', views: 760, applications: 48 },
  { title: 'HR Officer', company: 'Shoprite Zambia', views: 640, applications: 39 },
];

function AnalyticsTab({ dashboardData }: { dashboardData: any }) {
  const totalUsers = dashboardData?.total_users ?? 320;
  const activeJobs = dashboardData?.total_jobs ?? 191;
  const totalApps = dashboardData?.total_applications ?? 1205;
  const approvalRate = dashboardData?.approval_rate ?? '84%';

  const seekerPct = 72;
  const employerPct = 28;

  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Total Users', value: totalUsers, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active Jobs', value: activeJobs, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Total Applications', value: totalApps, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Approval Rate', value: approvalRate, color: 'text-orange-600', bg: 'bg-orange-50' },
        ].map((m) => (
          <div key={m.label} className={`${m.bg} rounded-xl p-5`}>
            <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            <p className="text-sm text-gray-600 mt-1">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Platform Growth bar chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Platform Growth</h2>
        <div className="flex items-end gap-3 h-40">
          {weekDays.map((day, i) => (
            <div key={day} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-green-500 rounded-t-md transition-all"
                style={{ height: `${barHeights[i]}%` }}
              />
              <span className="text-xs text-gray-500">{day}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">New registrations per day (this week)</p>
      </div>

      {/* User Distribution */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">User Distribution</h2>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-700 font-medium">Job Seekers</span>
              <span className="text-gray-500">{seekerPct}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${seekerPct}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-700 font-medium">Employers</span>
              <span className="text-gray-500">{employerPct}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${employerPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Job Categories Performance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Job Categories Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Category', 'Jobs', 'Applications', 'Fill Rate'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categoryData.map((row) => (
                <tr key={row.category} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{row.category}</td>
                  <td className="px-5 py-3 text-gray-600">{row.jobs}</td>
                  <td className="px-5 py-3 text-gray-600">{row.applications}</td>
                  <td className="px-5 py-3">
                    <span className="text-green-700 font-medium">{row.fillRate}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Performing Jobs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Top Performing Jobs</h2>
        <ul className="space-y-3">
          {topJobs.map((job, i) => (
            <li key={job.title} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
              <span className="w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                <p className="text-xs text-gray-500">{job.company}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-semibold text-gray-800">{job.applications} apps</p>
                <p className="text-xs text-gray-400">{job.views} views</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Reports Tab ──────────────────────────────────────────────────────────────

const reportCards = [
  {
    type: 'user-activity',
    label: 'User Activity Report',
    description: 'Complete breakdown of user registrations, logins, and activity',
    icon: <Users size={22} />,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    type: 'job-listings',
    label: 'Job Listings Report',
    description: 'Summary of all job postings, views, and application rates',
    icon: <Briefcase size={22} />,
    color: 'bg-green-50 text-green-600',
  },
  {
    type: 'company-performance',
    label: 'Company Performance Report',
    description: 'Analysis of company approvals, rejections, and job posting activity',
    icon: <Building2 size={22} />,
    color: 'bg-purple-50 text-purple-600',
  },
  {
    type: 'applications',
    label: 'Applications Report',
    description: 'Detailed report of all applications, statuses, and outcomes',
    icon: <FileText size={22} />,
    color: 'bg-orange-50 text-orange-600',
  },
];

function ReportsTab({
  recentReports,
  onGenerate,
}: {
  recentReports: RecentReport[];
  onGenerate: (type: string, label: string) => void;
}) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Generate Reports</h2>
        <p className="text-sm text-gray-500 mt-1">
          Download CSV reports with realistic Zambian data for analysis and record-keeping.
        </p>
      </div>

      {/* Report cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportCards.map((card) => (
          <div key={card.type} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
            <div className="flex items-start gap-4">
              <div className={`${card.color} p-3 rounded-lg flex-shrink-0`}>{card.icon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900">{card.label}</h3>
                <p className="text-sm text-gray-500 mt-1">{card.description}</p>
              </div>
            </div>
            <button
              onClick={() => onGenerate(card.type, card.label)}
              className="mt-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
            >
              <Download size={15} />
              Generate
            </button>
          </div>
        ))}
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Recent Reports</h3>
        {recentReports.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No reports generated yet. Click "Generate" above to create one.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentReports.map((r) => (
              <li key={r.id} className="py-3 flex items-center gap-3">
                <FileText size={16} className="text-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{r.name}</p>
                  <p className="text-xs text-gray-400 truncate">{r.filename}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{r.generatedAt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
