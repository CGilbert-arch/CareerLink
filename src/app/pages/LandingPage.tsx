import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import {
  Search, MapPin, Briefcase, Users, Building2, TrendingUp,
  CheckCircle, ArrowRight, Star, Shield, Zap,
  Code, Palette, BarChart2, Megaphone, DollarSign, Database
} from "lucide-react";
import { jobService } from "../../services/api";

interface Stats { total_jobs: number; total_companies: number; total_applicants: number; }
interface Category { id: number; name: string; jobs_count: number; }
interface Job {
  id: number; title: string;
  company: { company_name: string; logo?: string };
  location: string; employment_type: string;
  salary_min?: number; salary_max?: number; salary_currency?: string;
  created_at: string;
}

const categoryIcons: Record<string, any> = {
  Engineering: Code, Design: Palette, Product: BarChart2,
  Marketing: Megaphone, Sales: DollarSign, "Data Science": Database,
};

const testimonials = [
  { name: "Chanda Mwale", role: "Software Engineer", company: "Zamtel", text: "CareerLink helped me land my dream job in just 2 weeks. The platform is incredibly easy to use and the job matches were spot on.", avatar: "CM" },
  { name: "Mutale Bwalya", role: "HR Manager", company: "Zambia National Commercial Bank", text: "I found three great candidates within days of posting. The quality of applicants on CareerLink is outstanding.", avatar: "MB" },
  { name: "Natasha Phiri", role: "UX Designer", company: "MTN Zambia", text: "The best job platform I've used. Clean interface, real opportunities, and fast responses from employers.", avatar: "NP" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<Stats>({ total_jobs: 0, total_companies: 0, total_applicants: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [jobsRes, catsRes, statsRes] = await Promise.all([
          jobService.getFeaturedJobs(),
          jobService.getCategories(),
          jobService.getStatistics(),
        ]);
        setFeaturedJobs(jobsRes.data.data || []);
        setCategories(catsRes.data.data || []);
        setStats(statsRes.data.data || { total_jobs: 0, total_companies: 0, total_applicants: 0 });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (searchQuery) p.set("search", searchQuery);
    if (locationQuery) p.set("location", locationQuery);
    navigate(`/jobs?${p.toString()}`);
  };

  const fmt = (job: Job) => {
    if (job.salary_min && job.salary_max)
      return `ZMW ${Number(job.salary_min).toLocaleString()} – ZMW ${Number(job.salary_max).toLocaleString()}`;
    return "Negotiable";
  };

  const ago = (d: string) => {
    const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    return `${Math.floor(days / 7)}w ago`;
  };

  return (
    <div className="min-h-screen bg-white">

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-white pt-12 pb-20 px-4">
        {/* Subtle background blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-50 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl opacity-60 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-green-50 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl opacity-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto relative">
        <div className="max-w-3xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full text-green-700 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                {loading ? "Loading..." : `${stats.total_jobs.toLocaleString()}+ Active Jobs Available`}
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-[3.25rem] font-extrabold text-gray-900 leading-tight mb-5">
                Find Opportunities<br />
                <span className="text-green-600">That Shape</span><br />
                Your Future
              </h1>

              <p className="text-lg text-gray-500 leading-relaxed mb-8 max-w-xl mx-auto">
                Discover verified opportunities, connect with leading employers, and build your professional future with confidence.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-2 mb-6">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl">
                    <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Job title, skill, or company"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none"
                    />
                  </div>
                  <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl">
                    <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      placeholder="Lusaka, Ndola, or Remote"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 active:bg-green-800 transition-all shadow-sm hover:shadow-md whitespace-nowrap"
                  >
                    <Search className="w-4 h-4" />
                    Search Jobs
                  </button>
                </div>
              </form>

              {/* Popular searches */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs text-gray-400 font-medium">Popular:</span>
                {["Remote", "Software Developer", "Accountant", "Civil Engineer"].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => { setSearchQuery(tag); navigate(`/jobs?search=${encodeURIComponent(tag)}`); }}
                    className="px-3 py-1 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-green-50 hover:text-green-700 rounded-full transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────────────── */}
      <section className="bg-green-600 py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center text-white">
            {[
              { icon: Briefcase, value: loading ? "–" : `${stats.total_jobs.toLocaleString()}+`, label: "Jobs Posted" },
              { icon: Building2, value: loading ? "–" : `${stats.total_companies.toLocaleString()}+`, label: "Verified Companies" },
              { icon: Users, value: loading ? "–" : `${stats.total_applicants.toLocaleString()}+`, label: "Professionals Hired" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-1">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-3xl font-extrabold">{value}</div>
                <div className="text-green-100 text-sm font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── JOB CATEGORIES ───────────────────────────────────── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-green-600 text-sm font-semibold uppercase tracking-widest">Explore</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-3">Browse by Category</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Find the right opportunity in your area of expertise</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 animate-pulse h-28" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.name] || Briefcase;
                return (
                  <Link
                    key={cat.id}
                    to={`/jobs?category=${cat.id}`}
                    className="group bg-white rounded-2xl p-5 border border-gray-100 hover:border-green-300 hover:shadow-lg transition-all text-center"
                  >
                    <div className="w-12 h-12 bg-green-50 group-hover:bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3 transition-colors">
                      <Icon className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="text-sm font-semibold text-gray-800 group-hover:text-green-700 transition-colors leading-tight">{cat.name}</div>
                    <div className="text-xs text-gray-400 mt-1">{cat.jobs_count} jobs</div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="text-center mt-8">
            <Link to="/jobs" className="inline-flex items-center gap-2 text-green-600 font-semibold hover:text-green-700 text-sm">
              View all categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED JOBS ────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-green-600 text-sm font-semibold uppercase tracking-widest">Opportunities</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-2">Featured Jobs</h2>
              <p className="text-gray-500">Hand-picked roles from top verified employers</p>
            </div>
            <Link
              to="/jobs"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 border border-green-600 text-green-600 font-semibold text-sm rounded-xl hover:bg-green-50 transition-colors"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-50 rounded-2xl p-6 animate-pulse h-44" />
              ))}
            </div>
          ) : featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="group bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-xl hover:border-green-200 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
                      <Briefcase className="w-5 h-5 text-green-600" />
                    </div>
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-2.5 py-1 rounded-full capitalize">
                      {job.employment_type.replace("-", " ")}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 group-hover:text-green-700 transition-colors mb-1 line-clamp-1">
                    {job.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-3">{job.company?.company_name}</p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{job.location}</span>
                    </div>
                    <span className="font-medium text-gray-600">{fmt(job)}</span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-400">{ago(job.created_at)}</span>
                    <span className="text-xs font-semibold text-green-600 group-hover:underline">Apply Now →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 font-medium">No featured jobs yet.</p>
              <p className="text-gray-400 text-sm mt-1">Be the first to post a job!</p>
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link to="/jobs" className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700">
              View All Jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-green-600 text-sm font-semibold uppercase tracking-widest">Simple Process</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-3">How CareerLink Works</h2>
            <p className="text-gray-500">Get hired in three simple steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-green-100" />

            {[
              { step: "01", icon: Search, title: "Search & Discover", desc: "Browse thousands of verified job listings filtered by your skills, location, and preferences." },
              { step: "02", icon: Briefcase, title: "Apply with Ease", desc: "Submit your application in minutes with your profile and a tailored cover letter." },
              { step: "03", icon: CheckCircle, title: "Get Hired", desc: "Connect with employers, attend interviews, and land your dream role." },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center">
                <div className="w-20 h-20 bg-white border-2 border-green-100 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                  <Icon className="w-8 h-8 text-green-600" />
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-green-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {step.slice(1)}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY CAREERLINK ───────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-green-600 text-sm font-semibold uppercase tracking-widest">Why Us</span>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-5">
                The Smarter Way to<br />Find Your Next Role
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                CareerLink connects ambitious professionals with verified employers. We make the hiring process transparent, fast, and effective for everyone.
              </p>

              <div className="space-y-5">
                {[
                  { icon: Shield, title: "Verified Employers Only", desc: "Every company is reviewed and approved before posting jobs." },
                  { icon: Zap, title: "Fast Application Process", desc: "Apply to multiple jobs in minutes with your saved profile." },
                  { icon: Star, title: "Smart Job Matching", desc: "Get personalized recommendations based on your skills and experience." },
                  { icon: TrendingUp, title: "Career Growth Tools", desc: "Access resources, tips, and insights to advance your career." },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 mb-0.5">{title}</div>
                      <div className="text-sm text-gray-500">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-5">
              {[
                { value: "98%", label: "Employer Satisfaction", color: "bg-green-600" },
                { value: "2x", label: "Faster Hiring Process", color: "bg-emerald-500" },
                { value: "50k+", label: "Successful Placements", color: "bg-teal-600" },
                { value: "24/7", label: "Platform Availability", color: "bg-green-700" },
              ].map(({ value, label, color }) => (
                <div key={label} className={`${color} rounded-2xl p-6 text-white`}>
                  <div className="text-3xl font-extrabold mb-1">{value}</div>
                  <div className="text-sm text-white/80 font-medium">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-green-600 text-sm font-semibold uppercase tracking-widest">Success Stories</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-3">What Our Users Say</h2>
            <p className="text-gray-500">Real experiences from real professionals</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-green-400 text-green-400" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role} · {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────── */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl p-10 md:p-14 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
                Ready to Start Your Journey?
              </h2>
              <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of professionals who found their dream careers through CareerLink.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="px-8 py-4 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 transition-colors shadow-lg"
                >
                  Create Free Account
                </Link>
                <Link
                  to="/jobs"
                  className="px-8 py-4 bg-transparent border-2 border-white/60 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors"
                >
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
