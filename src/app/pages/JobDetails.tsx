import { Link, useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { MapPin, Briefcase, DollarSign, Clock, Building2, Bookmark, Share2, ChevronRight, AlertCircle, CheckCircle } from "lucide-react";
import { jobService, savedJobService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface Job {
  id: number; title: string; description: string; requirements: string[]; responsibilities: string[];
  location: string; employment_type: string; experience_level: string;
  salary_min?: number; salary_max?: number; salary_currency?: string;
  deadline?: string; created_at: string; views: number;
  company: { id: number; company_name: string; description?: string; industry?: string; logo?: string; website?: string; };
  category: { id: number; name: string };
}

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasApplied, setHasApplied] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [savingJob, setSavingJob] = useState(false);

  useEffect(() => {
    jobService.getJob(id!).then((res) => {
      setJob(res.data.data.job);
      setHasApplied(res.data.data.has_applied);
      setHasSaved(res.data.data.has_saved);
    }).catch(() => setError("Job not found or no longer available.")).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    setSavingJob(true);
    try { const res = await savedJobService.toggle(id!); setHasSaved(res.data.saved); }
    catch (e) { console.error(e); } finally { setSavingJob(false); }
  };

  const fmt = () => {
    if (!job) return "Negotiable";
    if (job.salary_min && job.salary_max) return `ZMW ${Number(job.salary_min).toLocaleString()} – ${Number(job.salary_max).toLocaleString()}`;
    return "Negotiable";
  };

  const ago = (d: string) => {
    const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    if (days === 0) return "Today"; if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`; return `${Math.floor(days / 7)} weeks ago`;
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/3" />
        <div className="bg-white rounded-2xl p-8 space-y-4">
          <div className="h-8 bg-gray-200 rounded w-2/3" />
          <div className="h-5 bg-gray-200 rounded w-1/3" />
          <div className="h-12 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );

  if (error || !job) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">{error || "Job not found"}</h2>
        <Link to="/jobs" className="text-green-600 hover:text-green-700 font-medium">Browse all jobs</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/jobs" className="hover:text-green-600">Jobs</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium truncate">{job.title}</span>
        </div>

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-5">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center flex-shrink-0">
              {job.company.logo ? <img src={job.company.logo} alt={job.company.company_name} className="w-full h-full rounded-2xl object-cover" /> : <Briefcase className="w-10 h-10 text-green-600" />}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <Building2 className="w-4 h-4" />
                <span className="font-medium">{job.company.company_name}</span>
                {job.company.industry && <span className="text-gray-400">· {job.company.industry}</span>}
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-6">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-green-500" />{job.location}</span>
                <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-green-500" /><span className="capitalize">{job.employment_type.replace("-", " ")}</span></span>
                <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4 text-green-500" />{fmt()}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-green-500" />{ago(job.created_at)}</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {hasApplied ? (
                  <span className="flex items-center gap-2 px-6 py-2.5 bg-green-100 text-green-700 font-semibold rounded-xl">
                    <CheckCircle className="w-4 h-4" /> Applied
                  </span>
                ) : (
                  <button onClick={() => { if (!isAuthenticated) navigate("/login"); else navigate(`/jobs/${id}/apply`); }}
                    className="px-8 py-2.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors">
                    Apply Now
                  </button>
                )}
                <button onClick={handleSave} disabled={savingJob}
                  className={`px-5 py-2.5 font-medium rounded-xl flex items-center gap-2 transition-colors ${hasSaved ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
                  <Bookmark className={`w-4 h-4 ${hasSaved ? "fill-green-600" : ""}`} />
                  {hasSaved ? "Saved" : "Save"}
                </button>
                <button onClick={() => navigator.clipboard?.writeText(window.location.href)}
                  className="px-5 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2">
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm">{job.description}</p>
            </div>
            {job.responsibilities?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Responsibilities</h2>
                <ul className="space-y-3">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-600">
                      <span className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-green-700 text-xs font-bold">{i + 1}</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {job.requirements?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Requirements</h2>
                <ul className="space-y-3">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-600">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Job Overview</h3>
              <div className="space-y-3 text-sm">
                {[
                  ["Category", job.category?.name],
                  ["Salary", fmt()],
                  ["Type", job.employment_type.replace("-", " ")],
                  ["Level", job.experience_level],
                  ["Location", job.location],
                  ["Views", job.views.toLocaleString()],
                  ...(job.deadline ? [["Deadline", new Date(job.deadline).toLocaleDateString()]] : []),
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-2">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900 capitalize text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">About Company</h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900 text-sm">{job.company.company_name}</div>
                  {job.company.industry && <div className="text-xs text-gray-500">{job.company.industry}</div>}
                </div>
              </div>
              {job.company.description && <p className="text-xs text-gray-600 mb-3 line-clamp-3">{job.company.description}</p>}
              {job.company.website && (
                <a href={job.company.website} target="_blank" rel="noopener noreferrer"
                  className="block w-full px-4 py-2 bg-gray-100 text-center text-sm text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors">
                  Visit Website
                </a>
              )}
            </div>

            {!hasApplied && (
              <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white">
                <h3 className="font-bold mb-2">Ready to Apply?</h3>
                <p className="text-sm text-green-100 mb-4">Don't miss this opportunity!</p>
                <button onClick={() => { if (!isAuthenticated) navigate("/login"); else navigate(`/jobs/${id}/apply`); }}
                  className="w-full px-4 py-2.5 bg-white text-green-700 font-semibold rounded-xl hover:bg-green-50 transition-colors text-sm">
                  Apply Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
