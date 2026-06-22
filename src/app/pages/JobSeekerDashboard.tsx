import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Briefcase, BookmarkCheck, FileText, Bell, Settings, User, TrendingUp, CheckCircle, Clock, XCircle } from "lucide-react";
import { applicationService, savedJobService, notificationService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface Application {
  id: number;
  status: string;
  created_at: string;
  job: {
    id: number;
    title: string;
    location: string;
    company: { company_name: string };
  };
}

interface SavedJob {
  id: number;
  title: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  created_at: string;
  company: { company_name: string };
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
  under_review: { label: "Under Review", color: "text-green-600 bg-green-100" },
  interview: { label: "Interview Scheduled", color: "text-green-600 bg-green-100" },
  accepted: { label: "Accepted", color: "text-green-700 bg-green-100" },
  rejected: { label: "Rejected", color: "text-red-600 bg-red-100" },
};

export default function JobSeekerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (user.role !== "seeker") {
      navigate(user.role === "admin" ? "/dashboard/admin" : "/dashboard/employer");
      return;
    }

    const fetchData = async () => {
      try {
        const [appsRes, savedRes, notifRes] = await Promise.all([
          applicationService.getApplications(),
          savedJobService.getSavedJobs(),
          notificationService.getNotifications(),
        ]);
        setApplications(appsRes.data.data?.data || []);
        setSavedJobs(savedRes.data.data?.data || []);
        setUnreadNotifications(notifRes.data.unread_count || 0);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const formatSalary = (job: SavedJob) => {
    if (job.salary_min && job.salary_max) {
      return `ZMW ${Number(job.salary_min).toLocaleString()} – ZMW ${Number(job.salary_max).toLocaleString()}`;
    }
    return "Negotiable";
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`;
    return `${Math.floor(days / 7)} weeks ago`;
  };

  const interviewCount = applications.filter((a) => a.status === "interview").length;
  const profileCompletion = user?.profile_completion || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-lg text-gray-600">Track your applications and find your next opportunity</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
                <div className="text-sm text-gray-600">Applications</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{interviewCount}</div>
                <div className="text-sm text-gray-600">Interviews</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookmarkCheck className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{savedJobs.length}</div>
                <div className="text-sm text-gray-600">Saved Jobs</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{profileCompletion}%</div>
                <div className="text-sm text-gray-600">Profile Strength</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Applications */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Recent Applications</h2>
              </div>

              {applications.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                  <p>No applications yet.</p>
                  <Link to="/jobs" className="mt-2 inline-block text-green-600 hover:text-green-700 text-sm font-medium">
                    Browse Jobs
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app) => {
                    const status = statusConfig[app.status] || { label: app.status, color: "text-gray-600 bg-gray-100" };
                    return (
                      <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1">
                            <Link to={`/jobs/${app.job.id}`} className="font-semibold text-gray-900 hover:text-green-600">
                              {app.job.title}
                            </Link>
                            <p className="text-sm text-gray-600 mt-1">{app.job.company?.company_name}</p>
                          </div>
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Applied: {timeAgo(app.created_at)}</span>
                          <span>•</span>
                          <span>{app.job.location}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Saved Jobs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Saved Jobs</h2>
              </div>

              {savedJobs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BookmarkCheck className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                  <p>No saved jobs yet.</p>
                  <Link to="/jobs" className="mt-2 inline-block text-green-600 hover:text-green-700 text-sm font-medium">
                    Browse Jobs
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedJobs.slice(0, 5).map((job) => (
                    <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <Link to={`/jobs/${job.id}`} className="font-semibold text-gray-900 hover:text-green-600">
                            {job.title}
                          </Link>
                          <p className="text-sm text-gray-600 mt-1">{job.company?.company_name}</p>
                        </div>
                        <Link
                          to={`/jobs/${job.id}/apply`}
                          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Apply
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{job.location}</span>
                        <span>•</span>
                        <span>{formatSalary(job)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Completion */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Strength</h3>
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600">Completion</span>
                  <span className="font-medium text-gray-900">{profileCompletion}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
              </div>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-sm">
                  {user?.name ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="text-gray-700">Full name</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  {user?.phone ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="text-gray-700">Phone number</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  {user?.bio ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="text-gray-700">Bio / About me</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  {user?.resume ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <span className="text-gray-700">Resume uploaded</span>
                </li>
              </ul>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  to="/jobs"
                  className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Briefcase className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">Browse Jobs</span>
                </Link>
                <Link
                  to="/notifications"
                  className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-900">
                    Notifications
                    {unreadNotifications > 0 && (
                      <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                        {unreadNotifications}
                      </span>
                    )}
                  </span>
                </Link>
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-2">Find More Jobs</h3>
              <p className="text-sm text-green-100 mb-4">
                Discover new opportunities that match your skills
              </p>
              <Link
                to="/jobs"
                className="block w-full px-4 py-2 bg-white text-green-600 text-center font-medium rounded-lg hover:bg-green-50 transition-colors"
              >
                Browse All Jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
