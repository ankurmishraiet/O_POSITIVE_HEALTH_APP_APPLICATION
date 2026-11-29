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
      </Route>
    </Routes>
  );
}