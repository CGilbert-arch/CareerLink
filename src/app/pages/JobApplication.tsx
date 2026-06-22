import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { Upload, FileText, CheckCircle, ChevronRight, AlertCircle } from "lucide-react";
import { jobService, applicationService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface Job { id: number; title: string; company: { company_name: string }; location: string; }

export default function JobApplication() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({ phone: "", resume: null as File | null, cover_letter: "" });

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    jobService.getJob(id!).then((res) => {
      setJob(res.data.data.job);
      if (res.data.data.has_applied) navigate(`/jobs/${id}`);
    }).catch(() => navigate("/jobs"));
  }, [id, isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.cover_letter.length < 50) { setError("Cover letter must be at least 50 characters."); return; }
    setLoading(true);
    try {
      const data = new FormData();
      data.append("cover_letter", formData.cover_letter);
      if (formData.phone) data.append("phone", formData.phone);
      if (formData.resume) data.append("resume", formData.resume);
      await applicationService.apply(id!, data);
      setShowSuccess(true);
      setTimeout(() => navigate("/dashboard/seeker"), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to submit. Please try again.");
    } finally { setLoading(false); }
  };

  if (showSuccess) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
        <p className="text-gray-500 text-sm mb-6">
          Your application for <strong>{job?.title}</strong> at <strong>{job?.company?.company_name}</strong> has been submitted. We'll notify you once reviewed.
        </p>
        <Link to="/dashboard/seeker" className="inline-block px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );

  if (!job) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/jobs" className="hover:text-green-600">Jobs</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/jobs/${id}`} className="hover:text-green-600 truncate">{job.title}</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800">Apply</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Apply for {job.title}</h1>
            <p className="text-gray-500 text-sm">{job.company?.company_name} · {job.location}</p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Info */}
            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-4">Your Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" value={user?.name || ""} readOnly className="w-full px-4 py-3 border border-gray-100 rounded-xl bg-gray-50 text-gray-600 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                  <input type="email" value={user?.email || ""} readOnly className="w-full px-4 py-3 border border-gray-100 rounded-xl bg-gray-50 text-gray-600 text-sm" />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm"
                  placeholder="+260 97X XXX XXX" />
              </div>
            </div>

            {/* Resume */}
            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-3">Resume / CV</h2>
              {user?.resume && !formData.resume && (
                <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
                  ✓ Your profile resume will be used. Upload a new one to override.
                </div>
              )}
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-green-400 transition-colors">
                <input type="file" id="resume" accept=".pdf,.doc,.docx" onChange={(e) => { if (e.target.files?.[0]) setFormData({ ...formData, resume: e.target.files[0] }); }} className="hidden" />
                <label htmlFor="resume" className="cursor-pointer">
                  {formData.resume ? (
                    <div className="flex items-center justify-center gap-3 text-green-600">
                      <FileText className="w-8 h-8" />
                      <div>
                        <div className="font-medium text-sm">{formData.resume.name}</div>
                        <div className="text-xs text-gray-500">{(formData.resume.size / 1024 / 1024).toFixed(2)} MB</div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-700">Click to upload your resume</p>
                      <p className="text-xs text-gray-400 mt-1">PDF, DOC, or DOCX (max 10MB)</p>
                    </>
                  )}
                </label>
              </div>
            </div>

            {/* Cover Letter */}
            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-3">Cover Letter *</h2>
              <textarea required value={formData.cover_letter} onChange={(e) => setFormData({ ...formData, cover_letter: e.target.value })}
                rows={7} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none text-sm"
                placeholder="Tell us why you're a great fit for this position..." />
              <p className="text-xs text-gray-400 mt-1.5">{formData.cover_letter.length} characters (minimum 50)</p>
            </div>

            {/* Checklist */}
            <div className="bg-green-50 border border-green-100 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Before you submit</h3>
              <ul className="space-y-2">
                {["Make sure your resume is up to date", "Double-check your contact information", "Customize your cover letter for this position"].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading}
                className="flex-1 py-3.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {loading ? "Submitting..." : "Submit Application"}
              </button>
              <Link to={`/jobs/${id}`} className="px-6 py-3.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
