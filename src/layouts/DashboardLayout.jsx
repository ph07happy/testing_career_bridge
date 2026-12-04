import React from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import LogoTransition from '../components/LogoTransition/LogoTransition';
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Users,
  User,
  Settings,
  LogOut,
  FileText,
  Search
} from 'lucide-react';
import './DashboardLayout.css';

export const DashboardLayout = () => {
  const { isEmployer, isApplicant, logout, userProfile, currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="dashboard-site-wrapper">
      <LogoTransition />
      <Navbar />

      <div className="container dashboard-main-container">
        {/* Sidebar Nav */}
        <aside className="dashboard-sidebar" aria-label="Dashboard Navigation">
          <div className="sidebar-profile-card">
            <div className="sidebar-avatar">
              {userProfile?.profilePicUrl ? (
                <img
                  src={userProfile.profilePicUrl}
                  alt={userProfile?.name || 'Profile'}
                  className="sidebar-avatar-img"
                />
              ) : (
                (userProfile?.name || currentUser?.email || 'U')[0].toUpperCase()
              )}
            </div>
            <div className="sidebar-user-meta">
              <span className="sidebar-user-name">
                {userProfile?.name || currentUser?.displayName || 'User'}
              </span>
              <span className="sidebar-user-badge">
                {isEmployer ? 'Employer Portal' : 'Applicant Portal'}
              </span>
            </div>
          </div>

          <nav className="sidebar-nav-links">
            {isEmployer ? (
              <>
                <NavLink
                  to="/employer/dashboard"
                  end
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>

                <NavLink
                  to="/employer/post-job"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <PlusCircle size={18} />
                  <span>Post New Job</span>
                </NavLink>

                <NavLink
                  to="/employer/jobs"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Briefcase size={18} />
                  <span>My Job Profiles</span>
                </NavLink>

                <NavLink
                  to="/employer/applications"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Users size={18} />
                  <span>Applications</span>
                </NavLink>

                <NavLink
                  to="/employer/profile"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <User size={18} />
                  <span>Company Profile</span>
                </NavLink>

                <NavLink
                  to="/employer/settings"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Settings size={18} />
                  <span>Settings</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/applicant/dashboard"
                  end
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>

                <NavLink
                  to="/jobs"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Search size={18} />
                  <span>Browse Jobs</span>
                </NavLink>

                <NavLink
                  to="/applicant/applications"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Briefcase size={18} />
                  <span>My Applications</span>
                </NavLink>

                <NavLink
                  to="/applicant/profile"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <User size={18} />
                  <span>My Profile</span>
                </NavLink>

                <NavLink
                  to="/applicant/resumes"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={18} />
                  <span>Resume / CV (Max 4)</span>
                </NavLink>

                <NavLink
                  to="/applicant/settings"
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                >
                  <Settings size={18} />
                  <span>Settings</span>
                </NavLink>
              </>
            )}

            <button onClick={handleLogout} className="sidebar-link sidebar-logout-btn">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Dynamic Outlet Area */}
        <main className="dashboard-content-area" id="dashboard-content">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default DashboardLayout;
