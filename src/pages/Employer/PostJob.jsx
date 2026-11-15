import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { jobService } from '../../services/jobService';
import { validateUrl } from '../../utils/validators';
import confetti from 'canvas-confetti';
import { Briefcase, Send, ArrowLeft, Sparkles } from 'lucide-react';
import './Employer.css';

export const PostJob = () => {
  const { currentUser, userProfile } = useAuth();
  const [formData, setFormData] = useState({
    jobProfile: '',
    jobDescription: '',
    stipend: '',
    deadline: '',
    firmName: userProfile?.firmName || '',
    skills: '',
    openings: '1',
    website: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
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

    if (!formData.jobProfile.trim()) newErrors.jobProfile = 'Job Profile / Title is required';
    if (!formData.jobDescription.trim()) newErrors.jobDescription = 'Job Description is required';
    if (!formData.stipend.trim()) newErrors.stipend = 'Stipend / CTC is required';
    if (!formData.deadline) newErrors.deadline = 'Application deadline is required';
    if (new Date(formData.deadline) < new Date().setHours(0, 0, 0, 0)) {
      newErrors.deadline = 'Deadline cannot be in the past';
    }
    if (!formData.firmName.trim()) newErrors.firmName = 'Firm / Company Name is required';
    if (!formData.skills.trim()) newErrors.skills = 'Prerequisite skills are required (comma separated)';

    const openingsNum = parseInt(formData.openings, 10);
    if (isNaN(openingsNum) || openingsNum <= 0) {
      newErrors.openings = 'Openings must be at least 1';
    }

    if (formData.website && formData.website.trim()) {
      const urlErr = validateUrl(formData.website, 'Company Website', false);
      if (urlErr) newErrors.website = urlErr;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please resolve all required fields before publishing.');
      return;
    }

    try {
      setSubmitting(true);
      const newJob = await jobService.createJob(currentUser, userProfile, {
        ...formData,
        openings: openingsNum,
        skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean)
      });

      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch {}

      toast.success(`Job profile "${newJob.jobProfile}" published successfully!`);
      navigate('/employer/jobs');
    } catch (err) {
      console.error('Job posting error:', err);
      toast.error(err.message || 'Failed to publish job profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="post-job-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Post New Job Profile</h2>
          <p className="section-subtitle">
            Publish a vetted vocational opportunity to aspiring candidates across Rotaract District 3011.
          </p>
        </div>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm">
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
      </div>

      <div className="card post-job-card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Job Profile / Title"
              name="jobProfile"
              value={formData.jobProfile}
              onChange={handleChange}
              placeholder="e.g. Associate Software Engineer, Digital Marketing Intern"
              required
              error={errors.jobProfile}
            />

            <FormField
              label="Firm / Company Name"
              name="firmName"
              value={formData.firmName}
              onChange={handleChange}
              placeholder="e.g. Apex Technologies LLP"
              required
              error={errors.firmName}
            />
          </div>

          <FormField
            label="Job Description & Responsibilities"
            name="jobDescription"
            type="textarea"
            value={formData.jobDescription}
            onChange={handleChange}
            placeholder="Outline core responsibilities, day-to-day duties, learning outcomes, and expectations..."
            required
            rows={5}
            error={errors.jobDescription}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Stipend / CTC"
              name="stipend"
              value={formData.stipend}
              onChange={handleChange}
              placeholder="e.g. ₹15,000 / month, ₹4.5 LPA, Unpaid / Volunteer"
              required
              error={errors.stipend}
            />

            <FormField
              label="Application Deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
              required
              error={errors.deadline}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Number of Openings"
              name="openings"
              type="number"
              min="1"
              value={formData.openings}
              onChange={handleChange}
              required
              error={errors.openings}
            />

            <FormField
              label="Company / Firm Website"
              name="website"
              type="url"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://example.com"
              error={errors.website}
              hint="Optional: include full URL starting with https://"
            />
          </div>

          <FormField
            label="Prerequisite Skills (Comma Separated)"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            placeholder="e.g. React, Node.js, Communication, SEO, Python"
            required
            error={errors.skills}
            hint="Enter skills separated by commas (e.g. JavaScript, CSS, Project Management)"
          />

          <div className="form-submit-bar">
            <button
              type="button"
              onClick={() => navigate('/employer/jobs')}
              className="btn btn-ghost"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-lg"
            >
              <Send size={18} />
              <span>{submitting ? 'Publishing & Syncing...' : 'Publish Job Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJob;
