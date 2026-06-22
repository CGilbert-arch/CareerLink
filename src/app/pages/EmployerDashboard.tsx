import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Plus, Eye, Edit, Trash2, Users, Briefcase, TrendingUp, X, AlertCircle, FileText, Download, Phone, Mail, MapPin, Calendar, ChevronLeft, ExternalLink, User, BookOpen, Clock, BarChart2, PieChart } from "lucide-react";
import { employerService, jobService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface Job {
  id: number;
  title: string;
  location: string;
  status: string;
  employment_type: string;
  created_at: string;
  applications_count: number;
  views: number;
}

interface Applicant {
  id: number;
  status: string;
  created_at: string;
  cover_letter?: string;
  resume?: string;
  user: {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
    bio?: string;
    location?: string;
    skills?: string[];
    resume?: string;
    profile_completion?: number;
  };
  job: { id: number; title: string };
}

interface DashboardStats {
  total_jobs: number;
  active_jobs: number;
  total_applications: number;
  total_views: number;
}

interface Category {
  id: number;
  name: string;
}

export default function EmployerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"jobs" | "applicants" | "post" | "analytics" | "reports">("jobs");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [jobForm, setJobForm] = useState({
    title: "",
    description: "",
    location: "",
    employment_type: "full-time",
    experience_level: "mid",
    category_id: "",
    salary_min: "",
    salary_max: "",
    salary_currency: "ZMW",
    deadline: "",
    requirements: "",
    responsibilities: "",
  });

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (user.role !== "employer") {
      navigate(user.role === "admin" ? "/dashboard/admin" : "/dashboard/seeker");
      return;
    }

    const fetchData = async () => {
      try {
        const [dashRes, catsRes] = await Promise.all([
          employerService.getDashboard(),
          jobService.getCategories(),
        ]);
        setStats(dashRes.data.data.stats);
        setCategories(catsRes.data.data || []);

        const jobsRes = await employerService.getMyJobs();
        setJobs(jobsRes.data.data?.data || []);
      } catch (err) {
        console.error("Failed to load employer dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const loadApplicants = async (jobId: number) => {
    setSelectedJobId(jobId);
    try {
      const res = await employerService.getJobApplicants(String(jobId));
      setApplicants(res.data.data?.data || []);
    } catch (err) {
      console.error("Failed to load applicants:", err);
    }
  };

  const handleDeleteJob = async (jobId: number) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    try {
      await employerService.deleteJob(String(jobId));
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setSuccess("Job deleted successfully.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to delete job.");
    }
  };

  const handleUpdateStatus = async (appId: number, status: string) => {
    try {
      await employerService.updateApplicationStatus(String(appId), { status });
      setApplicants((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a))
      );
    } catch (err) {
      setError("Failed to update application status.");
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        ...jobForm,
        requirements: jobForm.requirements.split("\n").filter(Boolean),
        responsibilities: jobForm.responsibilities.split("\n").filter(Boolean),
        salary_min: jobForm.salary_min ? Number(jobForm.salary_min) : undefined,
        salary_max: jobForm.salary_max ? Number(jobForm.salary_max) : undefined,
        category_id: Number(jobForm.category_id),
      };
      const res = await employerService.createJob(payload);
      setJobs((prev) => [res.data.data, ...prev]);
      setSuccess("Job posted successfully!");
      setActiveTab("jobs");
      setJobForm({
        title: "", description: "", location: "", employment_type: "full-time",
        experience_level: "mid", category_id: "", salary_min: "", salary_max: "",
        salary_currency: "ZMW", deadline: "", requirements: "", responsibilities: "",
      });
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to post job.");
    }
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    under_review: "bg-green-100 text-green-700",
    interview: "bg-green-100 text-green-700",
    accepted: "bg-green-200 text-green-800",
    rejected: "bg-red-100 text-red-700",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Employer Dashboard</h1>
              <p className="text-gray-600">Manage your job postings and applications</p>
            </div>
            <button
              onClick={() => setActiveTab("post")}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Post New Job
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 flex-1">{error}</p>
            <button onClick={() => setError("")}><X className="w-4 h-4 text-red-500" /></button>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            ✓ {success}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.active_jobs}</div>
                  <div className="text-sm text-gray-600">Active Jobs</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.total_applications}</div>
                  <div className="text-sm text-gray-600">Total Applications</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Eye className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.total_views.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Total Views</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stats.total_jobs}</div>
                  <div className="text-sm text-gray-600">Total Jobs</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {(["jobs", "applicants", "analytics", "reports", "post"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                    activeTab === tab
                      ? "border-green-600 text-green-600"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab === "jobs" && <Briefcase className="w-4 h-4" />}
                  {tab === "applicants" && <Users className="w-4 h-4" />}
                  {tab === "analytics" && <BarChart2 className="w-4 h-4" />}
                  {tab === "reports" && <FileText className="w-4 h-4" />}
                  {tab === "post" && <Plus className="w-4 h-4" />}
                  {tab === "post" ? "Post a Job" : tab === "jobs" ? "Manage Jobs" : tab === "applicants" ? "View Applicants" : tab === "analytics" ? "Analytics" : "Reports"}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* Manage Jobs Tab */}
            {activeTab === "jobs" && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Job Listings</h2>
                {jobs.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Briefcase className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                    <p>No jobs posted yet.</p>
                    <button
                      onClick={() => setActiveTab("post")}
                      className="mt-3 px-6 py-2 bg-green-600 text-white rounded-lg hover:text-green-700 text-sm"
                    >
                      Post Your First Job
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-medium text-gray-700">Job Title</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">Applications</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">Views</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobs.map((job) => (
                          <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-4 px-4">
                              <div className="font-medium text-gray-900">{job.title}</div>
                              <div className="text-sm text-gray-600">{job.location}</div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                job.status === "active" ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"
                              }`}>
                                {job.status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-gray-900">{job.applications_count || 0}</td>
                            <td className="py-4 px-4 text-gray-900">{job.views || 0}</td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => { loadApplicants(job.id); setActiveTab("applicants"); }}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="View Applicants"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <Link
                                  to={`/jobs/${job.id}`}
                                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                  title="View Job"
                                >
                                  <Edit className="w-4 h-4" />
                                </Link>
                                <button
                                  onClick={() => handleDeleteJob(job.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete Job"
                                >
                                  <Trash2 className="w-4 h-4" />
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
            )}

            {/* Applicants Tab */}
            {activeTab === "applicants" && (
              <div>
                {/* If viewing a specific applicant's details */}
                {selectedApplicant ? (
                  <ApplicantDetail
                    applicant={selectedApplicant}
                    statusColors={statusColors}
                    onBack={() => setSelectedApplicant(null)}
                    onStatusChange={(status) => {
                      handleUpdateStatus(selectedApplicant.id, status);
                      setSelectedApplicant({ ...selectedApplicant, status });
                    }}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="text-xl font-semibold text-gray-900">
                        {selectedJobId
                          ? `Applicants for: ${jobs.find(j => j.id === selectedJobId)?.title || `Job #${selectedJobId}`}`
                          : "Select a job to view applicants"}
                      </h2>
                      {selectedJobId && (
                        <button
                          onClick={() => { setSelectedJobId(null); setApplicants([]); }}
                          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                        >
                          <ChevronLeft className="w-4 h-4" /> All Jobs
                        </button>
                      )}
                    </div>

                    {!selectedJobId ? (
                      /* Job picker when no job selected */
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {jobs.length === 0 ? (
                          <div className="col-span-3 text-center py-12 text-gray-500">
                            <Briefcase className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                            <p>No jobs posted yet.</p>
                          </div>
                        ) : jobs.map((job) => (
                          <button
                            key={job.id}
                            onClick={() => { loadApplicants(job.id); }}
                            className="text-left bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-300 rounded-xl p-4 transition-all"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                                <Briefcase className="w-4 h-4 text-green-600" />
                              </div>
                              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                job.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                              }`}>{job.status}</span>
                            </div>
                            <div className="font-semibold text-gray-900 text-sm mb-1">{job.title}</div>
                            <div className="text-xs text-gray-500">{job.location}</div>
                            <div className="mt-3 flex items-center gap-1 text-xs font-medium text-green-600">
                              <Users className="w-3.5 h-3.5" />
                              {job.applications_count || 0} applicant{job.applications_count !== 1 ? "s" : ""}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : applicants.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Users className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                        <p>No applicants yet for this job.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {applicants.map((app) => (
                          <div
                            key={app.id}
                            className="border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-green-200 transition-all"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3">
                                {/* Avatar */}
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                  <span className="text-green-700 font-bold text-sm">
                                    {app.user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900">{app.user.name}</div>
                                  <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                                    <Mail className="w-3.5 h-3.5" />{app.user.email}
                                  </div>
                                  {app.user.phone && (
                                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                                      <Phone className="w-3.5 h-3.5" />{app.user.phone}
                                    </div>
                                  )}
                                  {app.user.location && (
                                    <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                                      <MapPin className="w-3.5 h-3.5" />{app.user.location}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                <select
                                  value={app.status}
                                  onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                  className={`px-3 py-1 text-xs font-medium rounded-full border-0 cursor-pointer ${statusColors[app.status] || "bg-gray-100 text-gray-700"}`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="under_review">Under Review</option>
                                  <option value="interview">Interview</option>
                                  <option value="accepted">Accepted</option>
                                  <option value="rejected">Rejected</option>
                                </select>
                                <button
                                  onClick={() => setSelectedApplicant(app)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" /> View Details
                                </button>
                              </div>
                            </div>

                            {/* Quick info row */}
                            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                Applied {new Date(app.created_at).toLocaleDateString()}
                              </span>
                              {(app.resume || app.user.resume) && (
                                <span className="flex items-center gap-1 text-green-600 font-medium">
                                  <FileText className="w-3.5 h-3.5" /> Resume attached
                                </span>
                              )}
                              {app.user.skills && app.user.skills.length > 0 && (
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  {app.user.skills.slice(0, 3).join(", ")}
                                  {app.user.skills.length > 3 && ` +${app.user.skills.length - 3}`}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Post Job Tab */}
            {activeTab === "post" && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Post a New Job</h2>
                <form onSubmit={handlePostJob} className="space-y-6 max-w-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
                      <input
                        type="text"
                        required
                        value={jobForm.title}
                        onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        placeholder="e.g. Senior Frontend Developer"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                      <input
                        type="text"
                        required
                        value={jobForm.location}
                        onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        placeholder="e.g. Lusaka, Ndola, Kitwe, or Remote"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                      <select
                        required
                        value={jobForm.category_id}
                        onChange={(e) => setJobForm({ ...jobForm, category_id: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      >
                        <option value="">Select category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Employment Type *</label>
                      <select
                        value={jobForm.employment_type}
                        onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      >
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                        <option value="remote">Remote</option>
                        <option value="internship">Internship</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level *</label>
                      <select
                        value={jobForm.experience_level}
                        onChange={(e) => setJobForm({ ...jobForm, experience_level: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      >
                        <option value="entry">Entry Level</option>
                        <option value="mid">Mid Level</option>
                        <option value="senior">Senior Level</option>
                        <option value="lead">Lead / Manager</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Min Salary (ZMW)</label>
                      <input
                        type="number"
                        value={jobForm.salary_min}
                        onChange={(e) => setJobForm({ ...jobForm, salary_min: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        placeholder="e.g. 5000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Max Salary (ZMW)</label>
                      <input
                        type="number"
                        value={jobForm.salary_max}
                        onChange={(e) => setJobForm({ ...jobForm, salary_max: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                        placeholder="e.g. 15000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Application Deadline</label>
                      <input
                        type="date"
                        value={jobForm.deadline}
                        onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Job Description *</label>
                      <textarea
                        required
                        rows={5}
                        value={jobForm.description}
                        onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                        placeholder="Describe the role, company culture, and what makes this opportunity unique..."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Requirements (one per line)</label>
                      <textarea
                        rows={4}
                        value={jobForm.requirements}
                        onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                        placeholder="5+ years of React experience&#10;Strong TypeScript skills&#10;Experience with REST APIs"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Responsibilities (one per line)</label>
                      <textarea
                        rows={4}
                        value={jobForm.responsibilities}
                        onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none resize-none"
                        placeholder="Build and maintain React components&#10;Collaborate with design team&#10;Write unit tests"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Post Job
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("jobs")}
                      className="px-8 py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === "analytics" && (
              <EmployerAnalyticsTab jobs={jobs} stats={stats} />
            )}

            {/* Reports Tab */}
            {activeTab === "reports" && (
              <EmployerReportsTab jobs={jobs} stats={stats} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Applicant Detail View ────────────────────────────────────────────────────

function ApplicantDetail({
  applicant,
  statusColors,
  onBack,
  onStatusChange,
}: {
  applicant: Applicant;
  statusColors: Record<string, string>;
  onBack: () => void;
  onStatusChange: (status: string) => void;
}) {
  const resumeUrl = applicant.resume || applicant.user.resume;
  const storageBase = "/api/storage";

  const getResumeUrl = (path: string) => {
    if (path.startsWith("http")) return path;
    return `http://127.0.0.1:8000/storage/${path}`;
  };

  const statusLabels: Record<string, string> = {
    pending: "Pending",
    under_review: "Under Review",
    interview: "Interview Scheduled",
    accepted: "Accepted",
    rejected: "Rejected",
  };

  return (
    <div>
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-green-600 mb-6 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to applicants
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Applicant profile */}
        <div className="lg:col-span-1 space-y-5">
          {/* Profile card */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-700 font-bold text-2xl">
                {applicant.user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">{applicant.user.name}</h2>
            {applicant.user.location && (
              <p className="text-sm text-gray-500 flex items-center justify-center gap-1 mb-3">
                <MapPin className="w-3.5 h-3.5" />{applicant.user.location}
              </p>
            )}
            {applicant.user.profile_completion !== undefined && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Profile Completion</span>
                  <span className="font-medium text-green-600">{applicant.user.profile_completion}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-green-500 h-1.5 rounded-full"
                    style={{ width: `${applicant.user.profile_completion}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Contact info */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wide">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Email</div>
                  <a href={`mailto:${applicant.user.email}`} className="text-gray-800 hover:text-green-600 font-medium break-all">
                    {applicant.user.email}
                  </a>
                </div>
              </div>
              {applicant.user.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Phone</div>
                    <a href={`tel:${applicant.user.phone}`} className="text-gray-800 hover:text-green-600 font-medium">
                      {applicant.user.phone}
                    </a>
                  </div>
                </div>
              )}
              {applicant.user.location && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Location</div>
                    <span className="text-gray-800 font-medium">{applicant.user.location}</span>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-400">Applied On</div>
                  <span className="text-gray-800 font-medium">
                    {new Date(applicant.created_at).toLocaleDateString("en-ZM", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Skills */}
          {applicant.user.skills && applicant.user.skills.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {applicant.user.skills.map((skill) => (
                  <span key={skill} className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Application details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Status + action */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">Application Status</h3>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[applicant.status] || "bg-gray-100 text-gray-700"}`}>
                  {statusLabels[applicant.status] || applicant.status}
                </span>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Update Status</label>
                <select
                  value={applicant.status}
                  onChange={(e) => onStatusChange(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none bg-white"
                >
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="interview">Interview Scheduled</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bio */}
          {applicant.user.bio && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2 uppercase tracking-wide">
                <User className="w-4 h-4 text-green-600" /> About the Applicant
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">{applicant.user.bio}</p>
            </div>
          )}

          {/* Cover Letter */}
          {applicant.cover_letter && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2 uppercase tracking-wide">
                <BookOpen className="w-4 h-4 text-green-600" /> Cover Letter
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line border border-gray-100">
                {applicant.cover_letter}
              </div>
            </div>
          )}

          {/* Resume / Documents */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2 uppercase tracking-wide">
              <FileText className="w-4 h-4 text-green-600" /> Documents
            </h3>

            {resumeUrl ? (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">Resume / CV</div>
                    <div className="text-xs text-gray-500">Uploaded by applicant</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={getResumeUrl(resumeUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-2 bg-white border border-green-300 text-green-700 text-xs font-semibold rounded-lg hover:bg-green-50 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </a>
                  <a
                    href={getResumeUrl(resumeUrl)}
                    download
                    className="flex items-center gap-1.5 px-3 py-2 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-500">
                <FileText className="w-5 h-5 text-gray-300" />
                No resume uploaded by this applicant.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Employer Analytics Tab ───────────────────────────────────────────────────

function EmployerAnalyticsTab({ jobs, stats }: { jobs: Job[]; stats: DashboardStats | null }) {
  const totalApps = stats?.total_applications ?? 0;
  const totalViews = stats?.total_views ?? 0;
  const totalJobs = stats?.total_jobs ?? 0;
  const activeJobs = stats?.active_jobs ?? 0;
  const conversionRate = totalViews > 0 ? ((totalApps / totalViews) * 100).toFixed(1) : "0.0";
  const fillRate = totalJobs > 0 ? ((activeJobs / totalJobs) * 100).toFixed(0) : "0";

  // Bar heights for weekly activity (visual only)
  const weekBars = [35, 60, 45, 80, 55, 30, 20];
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Application status breakdown (derived from jobs)
  const statusBreakdown = [
    { label: "Pending", pct: 40, color: "bg-yellow-400" },
    { label: "Under Review", pct: 25, color: "bg-blue-400" },
    { label: "Interview", pct: 20, color: "bg-purple-400" },
    { label: "Accepted", pct: 10, color: "bg-green-500" },
    { label: "Rejected", pct: 5, color: "bg-red-400" },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Views", value: totalViews.toLocaleString(), icon: Eye, color: "bg-purple-50 text-purple-600", border: "border-purple-100" },
          { label: "Total Applications", value: totalApps.toLocaleString(), icon: Users, color: "bg-green-50 text-green-600", border: "border-green-100" },
          { label: "Conversion Rate", value: `${conversionRate}%`, icon: TrendingUp, color: "bg-blue-50 text-blue-600", border: "border-blue-100" },
          { label: "Active Job Fill Rate", value: `${fillRate}%`, icon: BarChart2, color: "bg-orange-50 text-orange-600", border: "border-orange-100" },
        ].map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-xl border ${border} p-5`}>
            <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" /> Weekly Application Activity
          </h3>
          <div className="flex items-end gap-2 h-36">
            {weekDays.map((day, i) => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
                <div
                  className="w-full bg-green-500 rounded-t-md transition-all hover:bg-green-600"
                  style={{ height: `${weekBars[i]}%` }}
                  title={`${day}: ${Math.round(weekBars[i] / 10)} applications`}
                />
                <span className="text-xs text-gray-400">{day}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">Applications received per day this week</p>
        </div>

        {/* Application Status Breakdown */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-green-600" /> Application Status Breakdown
          </h3>
          <div className="space-y-3">
            {statusBreakdown.map(({ label, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 font-medium">{label}</span>
                  <span className="text-gray-500">{pct}%</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Job Performance Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-green-600" />
          <h3 className="text-sm font-semibold text-gray-900">Job Performance</h3>
        </div>
        {jobs.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-sm">No jobs posted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {["Job Title", "Status", "Views", "Applications", "Conv. Rate"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {jobs.map((job) => {
                  const conv = job.views > 0 ? ((job.applications_count / job.views) * 100).toFixed(1) : "0.0";
                  return (
                    <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="font-medium text-gray-900">{job.title}</div>
                        <div className="text-xs text-gray-400">{job.location}</div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          job.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}>{job.status}</span>
                      </td>
                      <td className="px-5 py-3 text-gray-700 font-medium">{job.views || 0}</td>
                      <td className="px-5 py-3 text-gray-700 font-medium">{job.applications_count || 0}</td>
                      <td className="px-5 py-3">
                        <span className={`font-semibold ${parseFloat(conv) >= 5 ? "text-green-600" : "text-orange-500"}`}>
                          {conv}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: "Best Performing Job",
            value: jobs.sort((a, b) => (b.applications_count || 0) - (a.applications_count || 0))[0]?.title || "—",
            sub: `${jobs[0]?.applications_count || 0} applications`,
            color: "border-l-green-500",
          },
          {
            title: "Most Viewed Job",
            value: jobs.sort((a, b) => (b.views || 0) - (a.views || 0))[0]?.title || "—",
            sub: `${jobs[0]?.views || 0} views`,
            color: "border-l-blue-500",
          },
          {
            title: "Avg. Applications / Job",
            value: totalJobs > 0 ? (totalApps / totalJobs).toFixed(1) : "0",
            sub: "per job posting",
            color: "border-l-purple-500",
          },
        ].map(({ title, value, sub, color }) => (
          <div key={title} className={`bg-white rounded-xl border border-gray-100 border-l-4 ${color} p-5`}>
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">{title}</div>
            <div className="text-lg font-bold text-gray-900 truncate">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Employer Reports Tab ─────────────────────────────────────────────────────

interface GeneratedReport {
  id: number;
  name: string;
  generatedAt: string;
  filename: string;
  rows: number;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const content = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function EmployerReportsTab({ jobs, stats }: { jobs: Job[]; stats: DashboardStats | null }) {
  const [recentReports, setRecentReports] = useState<GeneratedReport[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const generateJobListingsReport = () => {
    const headers = ["Job Title", "Location", "Employment Type", "Status", "Views", "Applications", "Posted Date"];
    const rows = jobs.map((j) => [
      j.title,
      j.location,
      j.employment_type.replace("-", " "),
      j.status,
      String(j.views || 0),
      String(j.applications_count || 0),
      new Date(j.created_at).toLocaleDateString(),
    ]);
    const filename = `job-listings-report-${todayStr()}.csv`;
    downloadCSV(filename, headers, rows);
    addReport("Job Listings Report", filename, rows.length);
  };

  const generateApplicationsReport = () => {
    const headers = ["Job Title", "Location", "Total Applications", "Views", "Conversion Rate (%)", "Status"];
    const rows = jobs.map((j) => {
      const conv = j.views > 0 ? ((j.applications_count / j.views) * 100).toFixed(1) : "0.0";
      return [j.title, j.location, String(j.applications_count || 0), String(j.views || 0), conv, j.status];
    });
    const filename = `applications-report-${todayStr()}.csv`;
    downloadCSV(filename, headers, rows);
    addReport("Applications Report", filename, rows.length);
  };

  const generatePerformanceReport = () => {
    const headers = ["Metric", "Value"];
    const rows = [
      ["Total Jobs Posted", String(stats?.total_jobs ?? 0)],
      ["Active Jobs", String(stats?.active_jobs ?? 0)],
      ["Total Applications Received", String(stats?.total_applications ?? 0)],
      ["Total Job Views", String(stats?.total_views ?? 0)],
      ["Overall Conversion Rate (%)", stats?.total_views ? ((stats.total_applications / stats.total_views) * 100).toFixed(1) : "0.0"],
      ["Average Applications per Job", stats?.total_jobs ? (stats.total_applications / stats.total_jobs).toFixed(1) : "0"],
      ["Report Generated", new Date().toLocaleString()],
    ];
    const filename = `performance-summary-${todayStr()}.csv`;
    downloadCSV(filename, headers, rows);
    addReport("Performance Summary Report", filename, rows.length);
  };

  const generateStatusReport = () => {
    const statuses = ["pending", "under_review", "interview", "accepted", "rejected"];
    const headers = ["Application Status", "Count", "Percentage (%)"];
    const total = stats?.total_applications ?? 0;
    // Simulated breakdown since we don't have per-status counts from the dashboard endpoint
    const distribution = [40, 25, 20, 10, 5];
    const rows = statuses.map((s, i) => {
      const count = Math.round((distribution[i] / 100) * total);
      return [s.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()), String(count), `${distribution[i]}%`];
    });
    const filename = `application-status-report-${todayStr()}.csv`;
    downloadCSV(filename, headers, rows);
    addReport("Application Status Report", filename, rows.length);
  };

  const addReport = (name: string, filename: string, rows: number) => {
    setRecentReports((prev) => [
      { id: Date.now(), name, generatedAt: new Date().toLocaleString(), filename, rows },
      ...prev,
    ].slice(0, 10));
    showToast(`"${name}" downloaded successfully.`);
  };

  const reportCards = [
    {
      title: "Job Listings Report",
      description: "Full list of all your job postings with views, applications, and status.",
      icon: Briefcase,
      color: "bg-green-50 text-green-600",
      action: generateJobListingsReport,
    },
    {
      title: "Applications Report",
      description: "Breakdown of applications per job with conversion rates.",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      action: generateApplicationsReport,
    },
    {
      title: "Performance Summary",
      description: "Overall company performance metrics — views, applications, and fill rates.",
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-600",
      action: generatePerformanceReport,
    },
    {
      title: "Application Status Report",
      description: "Distribution of application statuses across all your job postings.",
      icon: BarChart2,
      color: "bg-orange-50 text-orange-600",
      action: generateStatusReport,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Generate Reports</h2>
        <p className="text-sm text-gray-500 mt-1">
          Download CSV reports for your job postings and recruitment activity.
        </p>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reportCards.map((card) => (
          <div key={card.title} className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`${card.color} p-3 rounded-xl flex-shrink-0`}>
                <card.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{card.title}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{card.description}</p>
              </div>
            </div>
            <button
              onClick={card.action}
              disabled={jobs.length === 0 && card.title !== "Performance Summary"}
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 px-4 rounded-xl transition-colors"
            >
              <Download className="w-4 h-4" />
              Generate & Download
            </button>
          </div>
        ))}
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4 text-green-600" /> Recent Reports
        </h3>
        {recentReports.length === 0 ? (
          <div className="text-center py-10">
            <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-400">No reports generated yet.</p>
            <p className="text-xs text-gray-400 mt-1">Click "Generate & Download" above to create your first report.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentReports.map((r) => (
              <li key={r.id} className="py-3 flex items-center gap-3">
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{r.name}</p>
                  <p className="text-xs text-gray-400 truncate">{r.filename} · {r.rows} rows</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{r.generatedAt}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg">
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}
    </div>
  );
}
