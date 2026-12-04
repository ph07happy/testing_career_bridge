import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import FormField from '../../components/FormField/FormField';
import Loader from '../../components/Loader/Loader';
import { useToast } from '../../components/Toast/Toast';
import {
  verifyEmailWithCode,
  checkPasswordResetCode,
  completePasswordReset
} from '../../firebase/auth';
import { validatePassword } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';
import { CheckCircle2, AlertCircle, KeyRound, ArrowRight } from 'lucide-react';
import './Auth.css';

export const AuthAction = () => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const oobCode = searchParams.get('oobCode');

  const { isAuthenticated, role } = useAuth();
  const [status, setStatus] = useState('loading'); // loading | verifySuccess | resetForm | resetSuccess | error
  const [message, setMessage] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const handleAction = async () => {
      if (!mode || !oobCode) {
        // User returned via continueUrl after Firebase verified email
        if (isAuthenticated) {
          setStatus('verifySuccess');
          setMessage('Your email verification status has been updated. You can continue to your Career Bridge portal.');
        } else {
          setStatus('verifySuccess');
          setMessage('Your email action is complete. Please sign in to access your Career Bridge portal.');
        }
        return;
      }

      if (mode === 'verifyEmail') {
        try {
          await verifyEmailWithCode(oobCode);
          setStatus('verifySuccess');
          setMessage('Your email address has been verified successfully! Welcome to Career Bridge.');
        } catch (err) {
          setStatus('error');
          setMessage(err.message || 'This verification link is invalid or has already expired.');
        }
      } else if (mode === 'resetPassword') {
        try {
          const email = await checkPasswordResetCode(oobCode);
          setResetEmail(email);
          setStatus('resetForm');
        } catch (err) {
          setStatus('error');
          setMessage(err.message || 'This password reset link is invalid or has expired.');
        }
      } else {
        setStatus('error');
        setMessage('Unsupported verification action.');
      }
    };

    handleAction();
  }, [mode, oobCode, isAuthenticated]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const pwdCheck = validatePassword(newPassword);
    if (!pwdCheck.isValid) {
      toast.error(`Password requirement: ${pwdCheck.errors.join(', ')}`);
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      await completePasswordReset(oobCode, newPassword);
      setStatus('resetSuccess');
      setMessage('Your password has been reset successfully. You can now sign in with your new password.');
      toast.success('Password updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const targetDestination = isAuthenticated
    ? role === USER_ROLES.EMPLOYER
      ? '/employer/dashboard'
      : '/applicant/dashboard'
    : '/auth/login';

  return (
    <div className="auth-box card animate-modal-pop">
      <div className="auth-box-header">
        <RotaryWheel size={42} />
        <h2 className="auth-title">Career Bridge Verification</h2>
        <p className="auth-subtitle">Rotaract District 3011 &bull; Account Security</p>
      </div>

      {status === 'loading' && (
        <Loader message="Verifying your security request..." />
      )}

      {(status === 'verifySuccess' || status === 'resetSuccess') && (
        <div className="text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ color: 'var(--color-success)' }}>
            <CheckCircle2 size={52} />
          </div>
          <h3 style={{ color: 'var(--primary-dark-blue)', margin: 0 }}>
            {status === 'verifySuccess' ? 'Email Verified' : 'Password Updated'}
          </h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {message}
          </p>
          <button
            onClick={() => navigate(targetDestination)}
            className="btn btn-primary btn-lg w-full"
          >
            <span>{isAuthenticated ? 'Continue to Dashboard' : 'Proceed to Sign In'}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {status === 'resetForm' && (
        <form onSubmit={handlePasswordSubmit} noValidate>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
            Setting a new password for <strong>{resetEmail}</strong>.
          </p>
          <FormField
            label="New Password"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 8 chars, upper, lower, digit, symbol"
            required
          />
          <FormField
            label="Confirm New Password"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            required
          />
          <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
            <KeyRound size={18} />
            <span>{submitting ? 'Updating Password...' : 'Save New Password'}</span>
          </button>
        </form>
      )}

      {status === 'error' && (
        <div className="text-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ color: 'var(--color-error)' }}>
            <AlertCircle size={52} />
          </div>
          <h3 style={{ color: 'var(--primary-dark-blue)', margin: 0 }}>Verification Link Invalid</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {message}
          </p>
          <Link to="/auth/login" className="btn btn-primary w-full">
            Return to Sign In
          </Link>
        </div>
      )}
    </div>
  );
};

export default AuthAction;
