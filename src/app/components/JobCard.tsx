import { Link } from "react-router";
import { MapPin, Briefcase, DollarSign, Clock, Bookmark } from "lucide-react";

interface JobCardProps {
  id: string;
  title: string;
  company: string;
  location: string;
  employmentType: string;
  salary: string;
  postedDate: string;
  logo?: string;
  saved?: boolean;
}

export default function JobCard({ id, title, company, location, employmentType, salary, postedDate, logo, saved = false }: JobCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg hover:border-green-200 transition-all group">
      <div className="flex gap-4">
        <div className="flex-shrink-0">
          <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
            {logo ? (
              <img src={logo} alt={company} className="w-full h-full rounded-xl object-cover" />
            ) : (
              <Briefcase className="w-7 h-7 text-green-600" />
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <Link to={`/jobs/${id}`} className="group/link">
              <h3 className="font-semibold text-gray-900 group-hover/link:text-green-700 transition-colors">
                {title}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">{company}</p>
            </Link>
            <button className="flex-shrink-0 p-2 text-gray-300 hover:text-green-600 transition-colors">
              <Bookmark className={`w-5 h-5 ${saved ? "fill-green-600 text-green-600" : ""}`} />
            </button>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-gray-500 mb-4">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              <span>{location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-gray-400" />
              <span className="capitalize">{employmentType.replace("-", " ")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-gray-400" />
              <span>{salary}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>{postedDate}</span>
            </div>
          </div>

          <Link
            to={`/jobs/${id}`}
            className="inline-flex items-center justify-center px-5 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
