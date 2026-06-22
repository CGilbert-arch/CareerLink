import { Outlet, useLocation } from "react-router";
import Navigation from "./Navigation";
import Footer from "./Footer";

// Pages that should show the footer
const FOOTER_PAGES = ["/", "/jobs"];

export default function Layout() {
  const location = useLocation();

  const showFooter =
    location.pathname === "/" ||
    location.pathname === "/jobs" ||
    (location.pathname.startsWith("/jobs/") && !location.pathname.endsWith("/apply"));

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navigation />
      <main className="flex-1">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
