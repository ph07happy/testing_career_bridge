import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import SideRotaryWheel from './components/SideRotaryWheel/SideRotaryWheel';
import PageCurtain from './components/PageCurtain/PageCurtain';
import { USER_ROLES } from './utils/constants';

// Pages
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';
import Jobs from './pages/Jobs/Jobs';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import AuthAction from './pages/Auth/AuthAction';
import NotFound from './pages/Error/NotFound';

// Employer Pages
import EmployerDashboard from './pages/Employer/EmployerDashboard';
import PostJob from './pages/Employer/PostJob';
import MyJobs from './pages/Employer/MyJobs';
import EmployerApplications from './pages/Employer/EmployerApplications';
import EmployerProfile from './pages/Employer/EmployerProfile';
import EmployerSettings from './pages/Employer/EmployerSettings';

// Applicant Pages
import ApplicantDashboard from './pages/Applicant/ApplicantDashboard';
import ApplicantProfile from './pages/Applicant/ApplicantProfile';
import Resumes from './pages/Applicant/Resumes';
import MyApplications from './pages/Applicant/MyApplications';
import ApplicantSettings from './pages/Applicant/ApplicantSettings';

export const App = () => {
  return (
    <>
      <PageCurtain />
      <SideRotaryWheel />
      <Routes>
      {/* 1. Public Facing Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/404" element={<NotFound />} />
      </Route>

      {/* 2. Authentication Flow */}
      <Route path="/auth" element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="action" element={<AuthAction />} />
        <Route index element={<Navigate to="/auth/login" replace />} />
      </Route>

      {/* 3. Protected Employer Portal */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.EMPLOYER]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<EmployerDashboard />} />
        <Route path="post-job" element={<PostJob />} />
        <Route path="jobs" element={<MyJobs />} />
        <Route path="applications" element={<EmployerApplications />} />
        <Route path="profile" element={<EmployerProfile />} />
        <Route path="settings" element={<EmployerSettings />} />
        <Route index element={<Navigate to="/employer/dashboard" replace />} />
      </Route>

      {/* 4. Protected Applicant Portal */}
      <Route
        path="/applicant"
        element={
          <ProtectedRoute allowedRoles={[USER_ROLES.APPLICANT]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<ApplicantDashboard />} />
        <Route path="profile" element={<ApplicantProfile />} />
        <Route path="resumes" element={<Resumes />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="settings" element={<ApplicantSettings />} />
        <Route index element={<Navigate to="/applicant/dashboard" replace />} />
      </Route>

      {/* Catch-all 404 */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
      </Routes>
    </>
  );
};

export default App;
