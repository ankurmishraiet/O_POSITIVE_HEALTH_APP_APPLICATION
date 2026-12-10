import { Routes, Route, Navigate } from "react-router-dom";
import AdminLoginPage from "../components/admin/AdminLoginPage";
import AdminLayout from "../components/admin/AdminLayout";
import Dashboard from "../pages/Admin/Dashboard";
import AdminFeedback from "../pages/Admin/AdminFeedback";
import AdminService from "../pages/Admin/AdminService" 
// Your original placeholder page. Fix the path if your file is somewhere else
import Conditions from "../pages/Admin/Conditions"; 
import AppointmentRequests from "../pages/Admin/AppointmentRequests";
import CommunityAdminPage from "../pages/Admin/CommunityAdminPage";
import {
  InsuranceApplications,
  MedicalLoanApplications,
} from "../pages/Admin/ApplicationsPage";

// import ComingSoon from "../pages/Admin/ComingSoon";
import Doctors from "../pages/Admin/Doctors";
import Hospitals from "../pages/Admin/Hospitals";
import Videos from "../pages/Admin/Videos";
import Articles from "../pages/Admin/Articles";
import Feedback from "../pages/Admin/Feedback";
import Gallery from "../pages/Admin/Gallery";
import Newsletter from "../pages/Admin/Newsletter";
import AppPages from "../pages/Admin/AppPages";
import ContactRequests from "../pages/Admin/ContactRequests";
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/login" replace />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
  path="/admin/services"
  element={<AdminService />}
/>
      {/* All admin pages share the sidebar + header */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="/admin/appointment-requests" element={<AppointmentRequests />} />
        <Route path="/admin/conditions" element={<Conditions />} />
        <Route path="insurance" element={<InsuranceApplications />} />
        <Route path="medical-loan" element={<MedicalLoanApplications />} />
        <Route path="community" element={<CommunityAdminPage />} />
        <Route path="/admin/feedback" element={<AdminFeedback />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="hospitals" element={<Hospitals />} />
        <Route path="videos" element={<Videos />} />
        <Route path="articles" element={<Articles />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="newsletter" element={<Newsletter />} />
        <Route path="app-pages" element={<AppPages />} />
        <Route path="contact-requests" element={<ContactRequests />} />
        <Route path="app-feedback" element={<Feedback />} />
        {/* <Route path="patients" element={<ComingSoon title="Patients" />} />
        <Route path="appointments" element={<ComingSoon title="Appointments" />} />
        <Route path="reports" element={<ComingSoon title="Reports" />} />
        <Route path="pharmacy" element={<ComingSoon title="Pharmacy" />} />
        <Route path="locations" element={<ComingSoon title="Locations" />} />
        <Route path="notifications" element={<ComingSoon title="Notifications" />} /> */}
      </Route>
    </Routes>
  );
}