import React from 'react';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../components/Toast/Toast';
import { authService } from '../../services/authService';
import DeleteAccountSection from '../../components/DeleteAccountSection/DeleteAccountSection';
import { KeyRound, FileSpreadsheet } from 'lucide-react';
import './Applicant.css';

export const ApplicantSettings = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const handlePasswordReset = async () => {
    if (!currentUser?.email) return;
    try {
      await authService.resetPassword(currentUser.email);
      toast.success(`Password reset link dispatched to ${currentUser.email}.`);
    } catch (err) {
      toast.error('Failed to dispatch reset email.');
    }
  };

  return (
    <div className="applicant-settings-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Candidate Account Settings</h2>
          <p className="section-subtitle">Manage login credentials and review data protection policies.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6" style={{ maxWidth: '640px' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-dark-blue)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <KeyRound size={18} />
            <span>Password &amp; Security</span>
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
            Request a secure password reset link sent to your registered email address.
          </p>
          <button onClick={handlePasswordReset} className="btn btn-outline btn-sm">
            Send Reset Email
          </button>
        </div>

        <DeleteAccountSection
          roleLabel="Applicant"
          spaceSummary="It will permanently deletes your candidate profile, and submitted applications."
        />
      </div>
    </div>
  );
};

export default ApplicantSettings;
