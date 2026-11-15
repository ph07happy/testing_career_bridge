import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { validatePassword, validateEmail, validatePhone, validateUrl } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';
import { Building2, GraduationCap, CheckCircle2, XCircle, UserPlus } from 'lucide-react';
import './Auth.css';

export const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'employer' ? USER_ROLES.EMPLOYER : USER_ROLES.JOB_FINDER;

  const [activeTab, setActiveTab] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    firmName: '',
    mobile: '',
    email: '',
    linkedIn: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { registerEmployer, registerJobFinder } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Live password validation check
  const pwdValidation = validatePassword(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'Full Name is required';
    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;

    const phoneErr = validatePhone(formData.mobile);
    if (phoneErr) newErrors.mobile = phoneErr;

    if (activeTab === USER_ROLES.EMPLOYER) {
      if (!formData.firmName.trim()) newErrors.firmName = 'Firm / Company Name is required';
      const urlErr = validateUrl(formData.linkedIn, 'LinkedIn Profile URL', true);
      if (urlErr) newErrors.linkedIn = urlErr;
    }

    if (!pwdValidation.isValid) {
      newErrors.password = 'Please meet all password security rules';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please resolve the highlighted validation errors.');
      return;
    }

    try {
      setLoading(true);
      if (activeTab === USER_ROLES.EMPLOYER) {
        await registerEmployer({
          name: formData.name,
          firmName: formData.firmName,
          mobile: formData.mobile,
          email: formData.email,
          linkedIn: formData.linkedIn,
          password: formData.password,
          confirmPassword: formData.confirmPassword
        });
        toast.success('Employer account created successfully! Verification email dispatched.');
        navigate('/employer/dashboard');
      } else {
        await registerJobFinder({
          name: formData.name,
          mobile: formData.mobile,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword
        });
        toast.success('Job Finder account created successfully! Verification email dispatched.');
        navigate('/job-finder/dashboard');
      }
    } catch (err) {
      console.error('Registration error:', err);
      toast.error(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-box card animate-modal-pop" style={{ maxWidth: '580px' }}>
      <div className="auth-box-header">
        <RotaryWheel size={40} />
        <h2 className="auth-title">Create Career Bridge Account</h2>
        <p className="auth-subtitle">Rotaract District 3011 Initiative &bull; Free Membership</p>
      </div>

      {/* Role Tabs */}
      <div className="auth-role-tabs">
        <button
          type="button"
          onClick={() => setActiveTab(USER_ROLES.JOB_FINDER)}
          className={`role-tab-btn ${activeTab === USER_ROLES.JOB_FINDER ? 'active' : ''}`}
        >
          <GraduationCap size={16} />
          <span>Register as Job Finder</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab(USER_ROLES.EMPLOYER)}
          className={`role-tab-btn ${activeTab === USER_ROLES.EMPLOYER ? 'active' : ''}`}
        >
          <Building2 size={16} />
          <span>Register as Employer</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Sharma"
            required
            error={errors.name}
          />

          <FormField
            label="Mobile Number"
            name="mobile"
            type="tel"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="10-digit mobile"
            required
            error={errors.mobile}
          />
        </div>

        <FormField
          label="Email Address"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="yourname@domain.com"
          required
          error={errors.email}
        />

        {activeTab === USER_ROLES.EMPLOYER && (
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Firm / Company Name"
              name="firmName"
              value={formData.firmName}
              onChange={handleChange}
              placeholder="e.g. Apex Innovations Ltd."
              required
              error={errors.firmName}
            />

            <FormField
              label="LinkedIn Profile URL"
              name="linkedIn"
              type="url"
              value={formData.linkedIn}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/..."
              required
              error={errors.linkedIn}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Create Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Min 8 characters"
            required
            error={errors.password}
          />

          <FormField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            required
            error={errors.confirmPassword}
          />
        </div>

        {/* Live Password Rules Checklist (Section 15) */}
        {formData.password && (
          <div className="password-checklist-box">
            <span className="checklist-title">Password Security Requirements:</span>
            <ul className="checklist-items">
              <li className={formData.password.length >= 8 ? 'valid' : 'invalid'}>
                {formData.password.length >= 8 ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <span>At least 8 characters</span>
              </li>
              <li className={/[A-Z]/.test(formData.password) ? 'valid' : 'invalid'}>
                {/[A-Z]/.test(formData.password) ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <span>At least 1 uppercase letter (A-Z)</span>
              </li>
              <li className={/[a-z]/.test(formData.password) ? 'valid' : 'invalid'}>
                {/[a-z]/.test(formData.password) ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <span>At least 1 lowercase letter (a-z)</span>
              </li>
              <li className={/\d/.test(formData.password) ? 'valid' : 'invalid'}>
                {/\d/.test(formData.password) ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <span>At least 1 number (0-9)</span>
              </li>
              <li className={/[^A-Za-z0-9]/.test(formData.password) ? 'valid' : 'invalid'}>
                {/[^A-Za-z0-9]/.test(formData.password) ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                <span>At least 1 special character (!@#$%^&*)</span>
              </li>
            </ul>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full"
          style={{ marginTop: '1.25rem' }}
        >
          <UserPlus size={18} />
          <span>
            {loading
              ? 'Creating Account...'
              : `Register as ${activeTab === USER_ROLES.EMPLOYER ? 'Employer' : 'Job Finder'}`}
          </span>
        </button>
      </form>

      <div className="auth-footer-text">
        <span>Already have an account? </span>
        <Link to={`/auth/login?role=${activeTab}`} className="auth-footer-link">
          Sign In Here
        </Link>
      </div>
    </div>
  );
};

export default Register;
