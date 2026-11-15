import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { validateEmail } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';
import { Building2, GraduationCap, LogIn } from 'lucide-react';
import './Auth.css';

export const Login = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'employer' ? USER_ROLES.EMPLOYER : USER_ROLES.JOB_FINDER;
  const redirectPath = searchParams.get('redirect');

  const [activeTab, setActiveTab] = useState(initialRole);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;
    if (!formData.password) newErrors.password = 'Password is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      const res = await login(formData.email, formData.password);
      toast.success(`Welcome back, ${res.profile?.name || 'User'}!`);

      if (redirectPath) {
        navigate(decodeURIComponent(redirectPath));
      } else if (res.role === USER_ROLES.EMPLOYER) {
        navigate('/employer/dashboard');
      } else {
        navigate('/job-finder/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.message || 'Invalid credentials or user does not exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-box card animate-modal-pop">
      <div className="auth-box-header">
        <RotaryWheel size={40} />
        <h2 className="auth-title">Sign In to Career Bridge</h2>
        <p className="auth-subtitle">Rotaract District 3011 Vocational Platform</p>
      </div>

      {/* Role Toggle Selector */}
      <div className="auth-role-tabs">
        <button
          type="button"
          onClick={() => setActiveTab(USER_ROLES.JOB_FINDER)}
          className={`role-tab-btn ${activeTab === USER_ROLES.JOB_FINDER ? 'active' : ''}`}
        >
          <GraduationCap size={16} />
          <span>Job Finder</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab(USER_ROLES.EMPLOYER)}
          className={`role-tab-btn ${activeTab === USER_ROLES.EMPLOYER ? 'active' : ''}`}
        >
          <Building2 size={16} />
          <span>Employer</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <FormField
          label="Registered Email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="yourname@domain.com"
          required
          error={errors.email}
          autoComplete="email"
        />

        <FormField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="forgot-password-row">
          <Link to="/auth/forgot-password" className="forgot-password-link">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full"
          style={{ marginTop: '1rem' }}
        >
          <LogIn size={18} />
          <span>{loading ? 'Authenticating...' : `Sign In as ${activeTab === USER_ROLES.EMPLOYER ? 'Employer' : 'Job Finder'}`}</span>
        </button>
      </form>

      <div className="auth-footer-text">
        <span>Don't have an account? </span>
        <Link to={`/auth/register?role=${activeTab}`} className="auth-footer-link">
          Register Here
        </Link>
      </div>
    </div>
  );
};

export default Login;
