import React from 'react';
import useAuth from '../../hooks/useAuth';
import { useToast } from '../../components/Toast/Toast';
import { authService } from '../../services/authService';
import DeleteAccountSection from '../../components/DeleteAccountSection/DeleteAccountSection';
import { Shield, KeyRound } from 'lucide-react';
import './Employer.css';

export const EmployerSettings = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const handlePasswordReset = async () => {
    if (!currentUser?.email) return;
    try {
      await authService.resetPassword(currentUser.email);
      toast.success(`Password reset link sent to ${currentUser.email}.`);
    } catch (err) {
      toast.error('Failed to initiate password reset.');
    }
  };

  return (
    <div className="employer-settings-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Employer Account Settings</h2>
          <p className="section-subtitle">Manage security preferences and district integrations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6" style={{ maxWidth: '640px' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-dark-blue)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <KeyRound size={18} />
            <span>Password &amp; Authentication</span>
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
            To update your password, request a secure Firebase reset link delivered directly to your verified email.
          </p>
          <button onClick={handlePasswordReset} className="btn btn-outline btn-sm">
            Send Password Reset Link
          </button>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-dark-blue)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} />
            <span>District Security &amp; Sheets Sync</span>
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
            Your posted opportunities are mirrored directly into the official Rotaract District 3011 Employer Google Sheet:
          </p>
          <code style={{ display: 'block', padding: '0.6rem 0.85rem', backgroundColor: '#f1f5f9', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', marginBottom: '1rem', wordBreak: 'break-all' }}>
            Sheet ID: 1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec
          </code>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-light)' }}>
            All operations are executed via secure Google Apps Script without exposing any Google service credentials.
          </p>
        </div>

        <DeleteAccountSection
          roleLabel="Employer"
          spaceSummary="Permanently deletes your company profile, posted jobs, associated application records, uploaded profile picture, and your storage folder to free up space."
        />
      </div>
    </div>
  );
};

export default EmployerSettings;
