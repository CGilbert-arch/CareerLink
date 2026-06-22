import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Briefcase, User, Mail, Lock, CheckCircle, Building2, AlertCircle, Upload, FileText, Shield } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register, user, isAuthenticated } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") navigate("/dashboard/admin");
      else if (user.role === "employer") navigate("/dashboard/employer");
      else navigate("/dashboard/seeker");
    }
  }, [isAuthenticated, user]);

  const [formData, setFormData] = useState({
    name: "", email: "", password: "", password_confirmation: "",
    role: "seeker" as "seeker" | "employer",
    company_name: "", company_email: "", company_phone: "",
    industry: "", website: "", tpin: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (formData.password !== formData.password_confirmation) { setError("Passwords do not match."); return; }
    if (formData.role === "employer" && !certificateFile) {
      setError("Please upload your ZRA/PACRA registration certificate.");
      return;
    }
    setLoading(true);
    try {
      const payload: any = {
        name: formData.name, email: formData.email,
        password: formData.password, password_confirmation: formData.password_confirmation,
        role: formData.role,
      };
      if (formData.role === "employer") {
        payload.company_name = formData.company_name;
        payload.company_email = formData.company_email;
        if (formData.company_phone) payload.company_phone = formData.company_phone;
        if (formData.industry) payload.industry = formData.industry;
        if (formData.website) payload.website = formData.website;
        if (formData.tpin) payload.tpin = formData.tpin;
        if (certificateFile) payload.registration_certificate = certificateFile;
      }
      await register(payload);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all text-sm";
  const plainInputCls = "w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm";

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="w-full max-w-lg mx-auto">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-gray-900">Career<span className="text-green-600">Link</span></span>
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-7">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
            <p className="text-gray-500 text-sm">Join thousands of professionals on CareerLink</p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 p-3.5 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {(["seeker", "employer"] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setFormData({ ...formData, role })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.role === role ? "border-green-600 bg-green-50" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {role === "seeker"
                      ? <User className={`w-7 h-7 mx-auto mb-1.5 ${formData.role === role ? "text-green-600" : "text-gray-400"}`} />
                      : <Building2 className={`w-7 h-7 mx-auto mb-1.5 ${formData.role === role ? "text-green-600" : "text-gray-400"}`} />
                    }
                    <div className="text-sm font-medium text-gray-900 capitalize">
                      {role === "seeker" ? "Job Seeker" : "Employer"}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputCls} placeholder="e.g. Chanda Mwale" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputCls} placeholder="you@example.com" />
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="password" required minLength={8} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className={inputCls} placeholder="Min 8 chars" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="password" required value={formData.password_confirmation} onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })} className={inputCls} placeholder="Repeat" />
                </div>
              </div>
            </div>

            {/* Employer fields */}
            {formData.role === "employer" && (
              <div className="space-y-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-green-600" /> Company Information
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Company Name *</label>
                  <input type="text" required value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} className={plainInputCls} placeholder="e.g. Zamtel Ltd" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Company Email *</label>
                  <input type="email" required value={formData.company_email} onChange={(e) => setFormData({ ...formData, company_email: e.target.value })} className={plainInputCls} placeholder="hr@company.co.zm" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                    <input type="tel" value={formData.company_phone} onChange={(e) => setFormData({ ...formData, company_phone: e.target.value })} className={plainInputCls} placeholder="+260 97X XXX XXX" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Industry</label>
                    <input type="text" value={formData.industry} onChange={(e) => setFormData({ ...formData, industry: e.target.value })} className={plainInputCls} placeholder="e.g. Technology" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Website</label>
                    <input type="url" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} className={plainInputCls} placeholder="https://..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">TPIN Number</label>
                    <input type="text" value={formData.tpin} onChange={(e) => setFormData({ ...formData, tpin: e.target.value })} className={plainInputCls} placeholder="e.g. 1000123456" />
                  </div>
                </div>

                {/* ZRA/PACRA Certificate Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-green-600" />
                    ZRA / PACRA Certificate *
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
                      certificateFile ? "border-green-400 bg-green-50" : "border-gray-300 hover:border-green-400 bg-white"
                    }`}
                    onClick={() => document.getElementById("cert-upload")?.click()}
                  >
                    <input
                      type="file"
                      id="cert-upload"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                    />
                    {certificateFile ? (
                      <div className="flex items-center justify-center gap-3 text-green-700">
                        <FileText className="w-7 h-7 text-green-600" />
                        <div className="text-left">
                          <div className="text-sm font-semibold">{certificateFile.name}</div>
                          <div className="text-xs text-gray-500">{(certificateFile.size / 1024 / 1024).toFixed(2)} MB</div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setCertificateFile(null); }}
                          className="ml-2 text-red-400 hover:text-red-600 text-xs underline"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-700">Click to upload certificate</p>
                        <p className="text-xs text-gray-400 mt-1">PDF, JPG, or PNG · Max 10MB</p>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5">
                    Upload your ZRA Tax Clearance or PACRA Certificate of Incorporation. This is required for verification.
                  </p>
                </div>

                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">
                    Your company will be reviewed by our admin team. You will be able to post jobs once your certificate is verified and your account is approved.
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 active:bg-green-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="text-green-600 font-semibold hover:text-green-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
