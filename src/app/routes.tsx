import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout";
import LandingPage from "./pages/LandingPage";
import JobListings from "./pages/JobListings";
import JobDetails from "./pages/JobDetails";
import JobApplication from "./pages/JobApplication";
import Register from "./pages/Register";
import Login from "./pages/Login";
import JobSeekerDashboard from "./pages/JobSeekerDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: LandingPage },
      { path: "jobs", Component: JobListings },
      { path: "jobs/:id", Component: JobDetails },
      { path: "jobs/:id/apply", Component: JobApplication },
      { path: "register", Component: Register },
      { path: "login", Component: Login },
      { path: "dashboard/seeker", Component: JobSeekerDashboard },
      { path: "dashboard/employer", Component: EmployerDashboard },
      { path: "dashboard/admin", Component: AdminDashboard },
      { path: "notifications", Component: Notifications },
      { path: "profile", Component: Profile },
      { path: "*", Component: NotFound },
    ],
  },
]);
