import { Link } from "react-router";
import { Briefcase, Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-400">
      {/* Top section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand col — spans 2 */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Career<span className="text-green-400">Link</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs">
              Connecting ambitious professionals with verified employers. Your career journey starts here.
            </p>

            {/* Contact */}
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>support@careerlink.co.zm</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>+260 211 123 456</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span>Cairo Road, Lusaka, Zambia</span>
              </div>
            </div>

            {/* Social */}
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: "#" },
                { icon: Twitter, href: "#" },
                { icon: Linkedin, href: "#" },
                { icon: Instagram, href: "#" },
              ].map(({ icon: Icon, href }) => (
                <a
                  key={href + Icon.name}
                  href={href}
                  className="w-9 h-9 bg-gray-800 hover:bg-green-600 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4 text-gray-400 hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Job Seekers</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Browse Jobs", to: "/jobs" },
                { label: "My Dashboard", to: "/dashboard/seeker" },
                { label: "My Profile", to: "/profile" },
                { label: "Saved Jobs", to: "/dashboard/seeker" },
                { label: "Notifications", to: "/notifications" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-green-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Employers</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Post a Job", to: "/dashboard/employer" },
                { label: "Employer Dashboard", to: "/dashboard/employer" },
                { label: "Browse Candidates", to: "/dashboard/employer" },
                { label: "Register Company", to: "/register" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-green-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2.5">
              {[
                { label: "About Us", to: "/" },
                { label: "Contact", to: "/" },
                { label: "Privacy Policy", to: "/" },
                { label: "Terms of Service", to: "/" },
                { label: "Help Center", to: "/" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-green-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            &copy; {year} CareerLink. All rights reserved.
          </p>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-500">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
