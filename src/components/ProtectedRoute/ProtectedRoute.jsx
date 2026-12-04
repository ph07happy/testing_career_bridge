import React, { useState } from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loader from '../Loader/Loader';
import { useToast } from '../Toast/Toast';
import { USER_ROLES } from '../../utils/constants';
import { ShieldAlert, Building2, GraduationCap } from 'lucide-react';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser, role, loading, completeAccountSetup } = useAuth();
  const [completing, setCompleting] = useState(false);
  const location = useLocation();
  const toast = useToast();

  if (loading) {
    return <Loader message="Verifying authentication session..." fullScreen />;
  }

  // If not logged in, redirect to login page preserving the target return URL
  if (!currentUser) {
    return <Navigate to={`/auth/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Handle authenticated Firebase users whose Firestore profile wasn't initialized yet
  if (!role) {
    const handleFinishSetup = async (chosenRole) => {
      try {
        setCompleting(true);
        await completeAccountSetup(chosenRole);
        toast.success(`Account setup completed as ${chosenRole === USER_ROLES.EMPLOYER ? 'Employer' : 'Applicant'}!`);
      } catch (err) {
        toast.error(err.message || 'Could not complete account setup.');
      } finally {
        setCompleting(false);
      }
    };

    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '540px', margin: '0 auto', padding: '2.5rem' }}>
          <div style={{ color: 'var(--primary-dark-blue)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <ShieldAlert size={52} />
          </div>
          <h2 style={{ color: 'var(--primary-dark-blue)', marginBottom: '0.75rem' }}>
            Complete Your Account Setup
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            You are signed in as <strong>{currentUser.email}</strong>. Please confirm your account role to activate your Career Bridge portal:
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleFinishSetup(USER_ROLES.APPLICANT)}
              disabled={completing}
              className="btn btn-primary"
            >
              <GraduationCap size={18} />
              <span>{completing ? 'Setting up...' : 'Continue as Applicant'}</span>
            </button>
            <button
              onClick={() => handleFinishSetup(USER_ROLES.EMPLOYER)}
              disabled={completing}
              className="btn btn-secondary"
            >
              <Building2 size={18} />
              <span>{completing ? 'Setting up...' : 'Continue as Employer'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If role does not match required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const fallbackDashboard = role === USER_ROLES.EMPLOYER ? '/employer/dashboard' : '/applicant/dashboard';
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '2.5rem' }}>
          <div style={{ color: 'var(--color-warning)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <ShieldAlert size={56} />
          </div>
          <h2 style={{ color: 'var(--primary-dark-blue)', marginBottom: '0.75rem' }}>Access Restricted</h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            This portal is restricted to <strong>{allowedRoles.map((r) => (r === 'applicant' ? 'Applicant' : 'Employer')).join(' or ')}</strong> accounts.
            You are currently signed in as <strong>{role === 'employer' ? 'Employer' : 'Applicant'}</strong>.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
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
