import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { User, Mail, Phone, MapPin, FileText, Save, AlertCircle, CheckCircle, Upload } from "lucide-react";
import { authService } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

export default function Profile() {
  const { user, isAuthenticated, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({ name: "", phone: "", bio: "", location: "", skills: "" });

  useEffect(() => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user) setFormData({ name: user.name || "", phone: user.phone || "", bio: user.bio || "", location: user.location || "", skills: Array.isArray(user.skills) ? user.skills.join(", ") : "" });
  }, [isAuthenticated, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setSuccess(""); setLoading(true);
    try {
      const payload = { ...formData, skills: formData.skills ? formData.skills.split(",").map((s) => s.trim()).filter(Boolean) : [] };
      const res = await authService.updateProfile(payload);
      updateUser(res.data.data);
      setSuccess("Profile updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      const d = err.response?.data;
      setError(d?.errors ? Object.values(d.errors).flat().join(" ") : d?.message || "Failed to update profile.");
    } finally { setLoading(false); }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return; setLoading(true); setError("");
    try { await authService.uploadResume(resumeFile); setSuccess("Resume uploaded!"); setResumeFile(null); setTimeout(() => setSuccess(""), 3000); }
    catch { setError("Failed to upload resume."); } finally { setLoading(false); }
  };

  const inputCls = "w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm";
  const completion = user?.profile_completion || 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

        {/* Completion bar */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Profile Completion</span>
            <span className="text-sm font-bold text-green-600">{completion}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${completion}%` }} />
          </div>
        </div>

        {error && <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-200 rounded-xl"><AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" /><p className="text-sm text-red-700">{error}</p></div>}
        {success && <div className="mb-5 flex items-start gap-3 p-3.5 bg-green-50 border border-green-200 rounded-xl"><CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" /><p className="text-sm text-green-700">{success}</p></div>}

        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Personal Information</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputCls} placeholder="Your full name" /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" value={user?.email || ""} readOnly className="w-full pl-10 pr-4 py-3 border border-gray-100 rounded-xl bg-gray-50 text-gray-400 text-sm cursor-not-allowed" /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
              <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputCls} placeholder="+260 97X XXX XXX" /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Location</label>
              <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className={inputCls} placeholder="e.g. Lusaka, Copperbelt" /></div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
              <textarea rows={4} value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none text-sm" placeholder="Tell employers about yourself..." />
            </div>
            {user?.role === "seeker" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Skills <span className="text-gray-400 font-normal">(comma separated)</span></label>
                <input type="text" value={formData.skills} onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-sm" placeholder="React, TypeScript, Node.js" />
              </div>
            )}
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </form>
        </div>

        {user?.role === "seeker" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Resume / CV</h2>
            {user.resume && <div className="mb-4 flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl"><FileText className="w-4 h-4 text-green-600" /><span className="text-sm text-green-700">Resume uploaded ✓</span></div>}
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-green-400 transition-colors">
              <input type="file" id="resume-upload" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} className="hidden" />
              <label htmlFor="resume-upload" className="cursor-pointer">
                {resumeFile ? (
                  <div className="flex items-center justify-center gap-3 text-green-600">
                    <FileText className="w-7 h-7" />
                    <div><div className="font-medium text-sm">{resumeFile.name}</div><div className="text-xs text-gray-400">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB</div></div>
                  </div>
                ) : (
                  <><Upload className="w-9 h-9 text-gray-300 mx-auto mb-2" /><p className="text-sm font-medium text-gray-700">Click to upload resume</p><p className="text-xs text-gray-400 mt-1">PDF, DOC, or DOCX (max 10MB)</p></>
                )}
              </label>
            </div>
            {resumeFile && (
              <button onClick={handleResumeUpload} disabled={loading}
                className="mt-4 w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-60 text-sm">
                Upload Resume
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
