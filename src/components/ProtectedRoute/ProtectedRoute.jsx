import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loader from '../Loader/Loader';
import { ShieldAlert } from 'lucide-react';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader message="Verifying authentication session..." fullScreen />;
  }

  // If not logged in, redirect to login page preserving the target return URL
  if (!currentUser) {
    return <Navigate to={`/auth/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // If role does not match required role
  if (allowedRoles.length > 0 && (!role || !allowedRoles.includes(role))) {
    const fallbackDashboard = role === 'employer' ? '/employer/dashboard' : role === 'jobFinder' ? '/job-finder/dashboard' : '/';
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '2.5rem' }}>
          <div style={{ color: 'var(--color-warning)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <ShieldAlert size={56} />
          </div>
          <h2 style={{ color: 'var(--primary-dark-blue)', marginBottom: '0.75rem' }}>Access Restricted</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            This portal is restricted to <strong>{allowedRoles.map((r) => (r === 'jobFinder' ? 'Applicant' : 'Employer')).join(' or ')}</strong> accounts.
            You are currently signed in as <strong>{role === 'employer' ? 'Employer' : role === 'jobFinder' ? 'Applicant' : 'Unverified User'}</strong>.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button
              onClick={() => window.history.back()}
              className="btn btn-outline"
            >
              Go Back
            </button>
            <Link to={fallbackDashboard} className="btn btn-primary">
              Go to My Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
