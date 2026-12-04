import React, { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import { profileService } from '../../services/profileService';
import { jobService } from '../../services/jobService';
import FormField from '../../components/FormField/FormField';
import SkillsInput from '../../components/SkillsInput/SkillsInput';
import ProfilePictureUploader from '../../components/ProfilePictureUploader/ProfilePictureUploader';
import { useToast } from '../../components/Toast/Toast';
import { validatePhone, validateUrl, validateYear } from '../../utils/validators';
import { DEFAULT_SKILL_SUGGESTIONS, USER_ROLES } from '../../utils/constants';
import { User, Save, GraduationCap, Briefcase } from 'lucide-react';
import './Applicant.css';

export const ApplicantProfile = () => {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: userProfile?.name || currentUser?.displayName || '',
    mobile: userProfile?.mobile || '',
    skills: Array.isArray(userProfile?.skills) ? userProfile.skills.join(', ') : userProfile?.skills || '',
    portfolioUrl: userProfile?.portfolioUrl || '',
    linkedInUrl: userProfile?.linkedInUrl || '',
    githubUrl: userProfile?.githubUrl || '',
    secondaryPassingYear: userProfile?.secondaryPassingYear || '',
    seniorSecondaryPassingYear: userProfile?.seniorSecondaryPassingYear || '',
    graduationPassingYear: userProfile?.graduationPassingYear || '',
    graduationCourse: userProfile?.graduationCourse || ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const [skillSuggestions, setSkillSuggestions] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    const loadSuggestedSkills = async () => {
      try {
        setLoadingSkills(true);
        const employerSkills = await jobService.getSuggestedSkills();
        if (!active) return;
        const merged = [...employerSkills];
        const existingLower = new Set(employerSkills.map((s) => s.name.toLowerCase()));
        DEFAULT_SKILL_SUGGESTIONS.forEach((fallback) => {
          if (!existingLower.has(fallback.toLowerCase())) {
            merged.push({ name: fallback, count: 0, fromEmployers: false });
          }
        });
        setSkillSuggestions(merged);
      } catch (err) {
        console.warn('Could not load employer skill suggestions:', err);
        if (active) {
          setSkillSuggestions(
            DEFAULT_SKILL_SUGGESTIONS.map((name) => ({ name, count: 0, fromEmployers: false }))
          );
        }
      } finally {
        if (active) setLoadingSkills(false);
      }
    };
    loadSuggestedSkills();
    return () => {
      active = false;
    };
  }, []);

  const handleProfilePicUpload = async (file) => {
    try {
      setUploadingPic(true);
      await profileService.uploadProfilePicture(
        USER_ROLES.APPLICANT,
        currentUser.uid,
        file,
        userProfile
      );
      await refreshProfile();
      toast.success('Profile picture updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingPic(false);
    }
  };

  const handleProfilePicRemove = async () => {
    try {
      setUploadingPic(true);
      await profileService.removeProfilePicture(
        USER_ROLES.APPLICANT,
        currentUser.uid,
        userProfile
      );
      await refreshProfile();
      toast.success('Profile picture removed.');
    } catch (err) {
      toast.error(err.message || 'Failed to remove profile picture.');
    } finally {
      setUploadingPic(false);
    }
  };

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

    if (!formData.name.trim()) newErrors.name = 'Full Name is required';

    const phoneErr = validatePhone(formData.mobile);
    if (phoneErr) newErrors.mobile = phoneErr;

    if (formData.portfolioUrl && formData.portfolioUrl.trim()) {
      const pErr = validateUrl(formData.portfolioUrl, 'Portfolio URL', false);
      if (pErr) newErrors.portfolioUrl = pErr;
    }

    if (formData.linkedInUrl && formData.linkedInUrl.trim()) {
      const lErr = validateUrl(formData.linkedInUrl, 'LinkedIn URL', false);
      if (lErr) newErrors.linkedInUrl = lErr;
    }

    if (formData.githubUrl && formData.githubUrl.trim()) {
      const gErr = validateUrl(formData.githubUrl, 'GitHub Profile URL', false);
      if (gErr) newErrors.githubUrl = gErr;
    }

    if (formData.secondaryPassingYear) {
      const sErr = validateYear(formData.secondaryPassingYear, 'Secondary School Passing Year');
      if (sErr) newErrors.secondaryPassingYear = sErr;
    }

    if (formData.seniorSecondaryPassingYear) {
      const srErr = validateYear(formData.seniorSecondaryPassingYear, 'Senior Secondary Passing Year');
      if (srErr) newErrors.seniorSecondaryPassingYear = srErr;
    }

    if (formData.graduationPassingYear) {
      const gErr = validateYear(formData.graduationPassingYear, 'Graduation Passing Year');
      if (gErr) newErrors.graduationPassingYear = gErr;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please resolve the highlighted validation errors.');
      return;
    }

    try {
      setSaving(true);
      await profileService.updateApplicantProfile(currentUser.uid, {
        ...formData,
        skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean)
      });
      await refreshProfile();
      toast.success('Your profile details have been saved successfully.');
    } catch (err) {
      console.error('Profile update error:', err);
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="applicant-profile-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Candidate Profile &amp; Education</h2>
          <p className="section-subtitle">
            Provide your authentic educational history and skills to enhance your application competitiveness.
          </p>
        </div>
      </div>

      <div className="card profile-form-card">
        <form onSubmit={handleSubmit} noValidate>
          <ProfilePictureUploader
            name={formData.name || currentUser?.email}
            profilePicUrl={userProfile?.profilePicUrl || ''}
            onUpload={handleProfilePicUpload}
            onRemove={handleProfilePicRemove}
            uploading={uploadingPic}
            title="Candidate Profile Picture"
          />

          {/* Personal Info */}
          <div className="profile-section-divider">
            <User size={18} />
            <span>Personal &amp; Contact Identification</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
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

          <div className="form-group">
            <label className="form-label">Verified Account Email</label>
            <input
              type="text"
              value={currentUser?.email || ''}
              disabled
              className="form-input"
              style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
            />
          </div>

          {/* Education Details per Section 27 */}
          <div className="profile-section-divider" style={{ marginTop: '1.5rem' }}>
            <GraduationCap size={18} />
            <span>Academic Background</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Secondary School (10th) Passing Year"
              name="secondaryPassingYear"
              type="number"
              placeholder="e.g. 2018"
              value={formData.secondaryPassingYear}
              onChange={handleChange}
              error={errors.secondaryPassingYear}
            />

            <FormField
              label="Senior Secondary (12th) Passing Year"
              name="seniorSecondaryPassingYear"
              type="number"
              placeholder="e.g. 2020"
              value={formData.seniorSecondaryPassingYear}
              onChange={handleChange}
              error={errors.seniorSecondaryPassingYear}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Graduation Passing Year"
              name="graduationPassingYear"
              type="number"
              placeholder="e.g. 2024"
              value={formData.graduationPassingYear}
              onChange={handleChange}
              error={errors.graduationPassingYear}
            />

            <FormField
              label="Course / Degree at Graduation"
              name="graduationCourse"
              placeholder="e.g. B.Tech Computer Science, B.Com (Hons), BBA"
              value={formData.graduationCourse}
              onChange={handleChange}
            />
          </div>

          {/* Skills & Portfolio */}
          <div className="profile-section-divider" style={{ marginTop: '1.5rem' }}>
            <Briefcase size={18} />
            <span>Skills &amp; Professional Links</span>
          </div>

          <SkillsInput
            label="Skills Possessed"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
            suggestions={skillSuggestions}
            suggestionsTitle="Suggested Skills (Requested by Employers in Active Jobs)"
            loadingSuggestions={loadingSkills}
            placeholder="Type a skill and press Enter or comma, or click suggestions below"
            hint="Click any employer-requested skill suggestion to add it, or type custom skills separated by commas"
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Portfolio / Personal Website URL"
              name="portfolioUrl"
              type="url"
              placeholder="https://myportfolio.com"
              value={formData.portfolioUrl}
              onChange={handleChange}
              error={errors.portfolioUrl}
            />

            <FormField
              label="LinkedIn Profile URL"
              name="linkedInUrl"
              type="url"
              placeholder="https://linkedin.com/in/username"
              value={formData.linkedInUrl}
              onChange={handleChange}
              error={errors.linkedInUrl}
            />
          </div>

          <FormField
            label="GitHub Profile URL"
            name="githubUrl"
            type="url"
            placeholder="https://github.com/username"
            value={formData.githubUrl}
            onChange={handleChange}
            error={errors.githubUrl}
            hint="Optional: share your GitHub repositories and open-source contributions"
          />

          <div className="profile-submit-bar">
            <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
              <Save size={18} />
              <span>{saving ? 'Saving Profile...' : 'Save Profile Details'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicantProfile;
