import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router";
import { Search, MapPin, SlidersHorizontal, X, Briefcase } from "lucide-react";
import JobCard from "../components/JobCard";
import { jobService } from "../../services/api";

interface Job { id: number; title: string; company: { company_name: string; logo?: string }; location: string; employment_type: string; salary_min?: number; salary_max?: number; salary_currency?: string; created_at: string; }
interface Category { id: number; name: string; }
interface PaginationMeta { current_page: number; last_page: number; total: number; per_page: number; }

export default function JobListings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    location: searchParams.get("location") || "",
    employment_type: searchParams.get("employment_type") || "",
    category: searchParams.get("category") || "",
    page: Number(searchParams.get("page") || 1),
  });

  const employmentTypes = [
    { value: "full-time", label: "Full-time" }, { value: "part-time", label: "Part-time" },
    { value: "contract", label: "Contract" }, { value: "remote", label: "Remote" }, { value: "internship", label: "Internship" },
  ];

  useEffect(() => { jobService.getCategories().then((res) => setCategories(res.data.data || [])); }, []);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page: filters.page, per_page: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.location) params.location = filters.location;
      if (filters.employment_type) params.employment_type = filters.employment_type;
      if (filters.category) params.category = filters.category;
      const res = await jobService.getJobs(params);
      const data = res.data.data;
      setJobs(data.data || []);
      setMeta({ current_page: data.current_page, last_page: data.last_page, total: data.total, per_page: data.per_page });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
    const params: any = {};
    if (filters.search) params.search = filters.search;
    if (filters.location) params.location = filters.location;
    if (filters.employment_type) params.employment_type = filters.employment_type;
    if (filters.category) params.category = filters.category;
    if (filters.page > 1) params.page = String(filters.page);
    setSearchParams(params);
  }, [filters, fetchJobs]);

  const clearFilters = () => setFilters({ search: "", location: "", employment_type: "", category: "", page: 1 });

  const formatSalary = (job: Job) => {
    if (job.salary_min && job.salary_max) return `ZMW ${Number(job.salary_min).toLocaleString()} – ${Number(job.salary_max).toLocaleString()}`;
    return "Negotiable";
  };

  const timeAgo = (d: string) => {
    const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    if (days === 0) return "Today"; if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`; return `${Math.floor(days / 7)} weeks ago`;
  };

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-900">Filters</h2>
        <button onClick={clearFilters} className="text-xs text-green-600 hover:text-green-700 font-medium">Clear All</button>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-800 mb-3">Employment Type</h3>
        <div className="space-y-2">
          {employmentTypes.map((type) => (
            <label key={type.value} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="radio" name="empType" checked={filters.employment_type === type.value}
                onChange={() => setFilters({ ...filters, employment_type: type.value, page: 1 })}
                className="w-4 h-4 accent-green-600" />
              <span className="text-sm text-gray-600 group-hover:text-gray-900">{type.label}</span>
            </label>
          ))}
          {filters.employment_type && <button onClick={() => setFilters({ ...filters, employment_type: "", page: 1 })} className="text-xs text-red-500 mt-1">Clear</button>}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-800 mb-3">Category</h3>
        <div className="space-y-2">
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="radio" name="cat" checked={filters.category === String(cat.id)}
                onChange={() => setFilters({ ...filters, category: String(cat.id), page: 1 })}
                className="w-4 h-4 accent-green-600" />
              <span className="text-sm text-gray-600 group-hover:text-gray-900">{cat.name}</span>
            </label>
          ))}
          {filters.category && <button onClick={() => setFilters({ ...filters, category: "", page: 1 })} className="text-xs text-red-500 mt-1">Clear</button>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-7">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Find Your Perfect Job</h1>
          <p className="text-gray-500">{meta ? `${meta.total.toLocaleString()} jobs available` : "Loading..."}</p>
        </div>

        {/* Search */}
        <form onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, page: 1 })); }} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 mb-6">
          <div className="flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 bg-gray-50 rounded-xl">
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input type="text" placeholder="Job title, skill, or company" value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none" />
            </div>
            <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 bg-gray-50 rounded-xl">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input type="text" placeholder="City or remote" value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none" />
            </div>
            <button type="submit" className="px-6 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors">Search</button>
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className="md:hidden px-4 py-2.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-xl flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </form>

        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-20">
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile Filter Modal */}
          {showFilters && (
            <div className="md:hidden fixed inset-0 bg-black/50 z-50 flex items-end">
              <div className="bg-white w-full rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                  <button onClick={() => setShowFilters(false)}><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <FilterPanel />
                <button onClick={() => setShowFilters(false)} className="mt-6 w-full py-3 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700">Apply Filters</button>
              </div>
            </div>
          )}

          {/* Job List */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse h-32" />
                ))}
              </div>
            ) : jobs.length > 0 ? (
              <>
                <div className="space-y-3">
                  {jobs.map((job) => (
                    <JobCard key={job.id} id={String(job.id)} title={job.title}
                      company={job.company?.company_name || "Unknown"} location={job.location}
                      employmentType={job.employment_type} salary={formatSalary(job)} postedDate={timeAgo(job.created_at)} />
                  ))}
                </div>
                {meta && meta.last_page > 1 && (
                  <div className="mt-8 flex justify-center gap-2">
                    <button onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} disabled={meta.current_page === 1}
                      className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40">Previous</button>
                    {[...Array(Math.min(meta.last_page, 5))].map((_, i) => (
                      <button key={i + 1} onClick={() => setFilters((f) => ({ ...f, page: i + 1 }))}
                        className={`px-4 py-2 rounded-lg text-sm ${meta.current_page === i + 1 ? "bg-green-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
                        {i + 1}
                      </button>
                    ))}
                    <button onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} disabled={meta.current_page === meta.last_page}
                      className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40">Next</button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-500 mb-4 text-sm">Try adjusting your search filters</p>
                <button onClick={clearFilters} className="px-6 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700">Clear Filters</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
