import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../RotaryWheel/RotaryWheel';
import { X, Building2, GraduationCap, UserPlus } from 'lucide-react';
import './AuthPopup.css';

export const AuthPopup = () => {
  const { isAuthenticated, isAuthPopupOpen, closeAuthPopup, openAuthPopup } = useAuth();
  const [hasPromptedOnVisit, setHasPromptedOnVisit] = useState(false);
  const navigate = useNavigate();

  // Show small rounded popup on initial visit / refresh if unauthenticated
  useEffect(() => {
    if (!isAuthenticated && !hasPromptedOnVisit) {
      const sessionDismissed = sessionStorage.getItem('cb_auth_popup_dismissed');
      if (!sessionDismissed) {
        // Small delay for smooth entry experience
        const timer = setTimeout(() => {
          openAuthPopup();
          setHasPromptedOnVisit(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, hasPromptedOnVisit, openAuthPopup]);

  if (!isAuthPopupOpen || isAuthenticated) {
    return null;
  }

  const handleDismiss = () => {
    sessionStorage.setItem('cb_auth_popup_dismissed', 'true');
    closeAuthPopup();
  };

  const handleEmployerSignIn = () => {
    handleDismiss();
    navigate('/auth/login?role=employer');
  };

  const handleJobFinderSignIn = () => {
    handleDismiss();
    navigate('/auth/login?role=jobFinder');
  };

  const handleRegister = () => {
    handleDismiss();
    navigate('/auth/register');
  };

  return (
    <aside
      className="auth-popup-floating-wrapper animate-modal-pop"
      role="dialog"
      aria-labelledby="auth-popup-title"
      aria-modal="false"
    >
      <div className="auth-popup-card">
        {/* Header with Rotary branding & Close X */}
        <div className="auth-popup-header">
          <div className="auth-popup-brand-badge">
            <RotaryWheel size={24} />
            <span className="auth-popup-subtitle">District 3011 Initiative</span>
          </div>
          <button
            onClick={handleDismiss}
            className="auth-popup-close-btn"
            aria-label="Close Authentication Popup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <h3 id="auth-popup-title" className="auth-popup-heading">
          Welcome to Career Bridge
        </h3>
        <p className="auth-popup-text">
          Connect with trusted employers or discover vetted opportunities tailored for youth.
        </p>

        {/* Action Buttons required by spec */}
        <div className="auth-popup-buttons">
          <button
            onClick={handleEmployerSignIn}
            className="auth-action-btn employer-btn"
          >
            <Building2 size={18} />
            <span>Sign In as Employer</span>
          </button>

          <button
            onClick={handleJobFinderSignIn}
            className="auth-action-btn jobfinder-btn"
          >
            <GraduationCap size={18} />
            <span>Sign In as Job Finder</span>
          </button>

          <button
            onClick={handleRegister}
            className="auth-action-btn register-btn"
          >
            <UserPlus size={18} />
            <span>Register New Account</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AuthPopup;
