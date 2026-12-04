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

        <div className="card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-dark-blue)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileSpreadsheet size={18} />
            <span>District Google Sheets Record</span>
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
            Your submitted applications are synced to the official Rotaract District 3011 Candidate Google Sheet:
          </p>
          <code style={{ display: 'block', padding: '0.6rem 0.85rem', backgroundColor: '#f1f5f9', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', marginBottom: '1rem', wordBreak: 'break-all' }}>
            Sheet ID: 1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA
          </code>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-light)' }}>
            Passwords and private authentication tokens are strictly excluded from all spreadsheet synchronization.
          </p>
        </div>

        <DeleteAccountSection
          roleLabel="Applicant"
          spaceSummary="Permanently deletes your candidate profile, submitted applications, all uploaded resumes, your profile picture, and your storage folder to free up space."
        />
      </div>
    </div>
  );
};

export default ApplicantSettings;
