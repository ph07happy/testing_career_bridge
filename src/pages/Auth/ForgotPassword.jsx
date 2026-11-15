import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { authService } from '../../services/authService';
import { validateEmail } from '../../utils/validators';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import './Auth.css';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await authService.resetPassword(email);
      setSubmitted(true);
      toast.success('Password reset link dispatched to your email.');
    } catch (err) {
      console.error('Password reset error:', err);
      toast.error(err.message || 'Failed to dispatch reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-box card animate-modal-pop">
      <div className="auth-box-header">
        <RotaryWheel size={40} />
        <h2 className="auth-title">Reset Your Password</h2>
        <p className="auth-subtitle">Career Bridge &bull; Rotaract District 3011</p>
      </div>

      {submitted ? (
        <div className="reset-success-box text-center">
          <div style={{ color: 'var(--color-success)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <CheckCircle2 size={48} />
          </div>
          <h3 style={{ color: 'var(--primary-dark-blue)', marginBottom: '0.5rem' }}>Check Your Inbox</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            A secure password-reset link has been sent to <strong>{email}</strong>. Follow the instructions in the email to set your new password.
          </p>
          <Link to="/auth/login" className="btn btn-primary w-full">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
            Enter your registered account email and we will send you a secure Firebase link to reset your password.
          </p>

          <FormField
            label="Registered Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            placeholder="yourname@domain.com"
            required
            error={error}
          />

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg w-full"
            style={{ marginTop: '0.75rem' }}
          >
            <KeyRound size={18} />
            <span>{loading ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
          </button>

          <div className="auth-footer-text" style={{ marginTop: '1.5rem' }}>
            <Link to="/auth/login" className="auth-footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ArrowLeft size={16} />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
