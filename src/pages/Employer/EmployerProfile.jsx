import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { profileService } from '../../services/profileService';
import FormField from '../../components/FormField/FormField';
import ProfilePictureUploader from '../../components/ProfilePictureUploader/ProfilePictureUploader';
import { useToast } from '../../components/Toast/Toast';
import { validateUrl } from '../../utils/validators';
import { USER_ROLES } from '../../utils/constants';
import { Save } from 'lucide-react';
import './Employer.css';

export const EmployerProfile = () => {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: userProfile?.name || currentUser?.displayName || '',
    firmName: userProfile?.firmName || '',
    mobile: userProfile?.mobile || '',
    linkedIn: userProfile?.linkedIn || '',
    githubUrl: userProfile?.githubUrl || ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingPic, setUploadingPic] = useState(false);
  const toast = useToast();

  const handleProfilePicUpload = async (file) => {
    try {
      setUploadingPic(true);
      await profileService.uploadProfilePicture(
        USER_ROLES.EMPLOYER,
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
        USER_ROLES.EMPLOYER,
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
    if (!formData.name.trim()) {
      setErrors({ name: 'Name is required' });
      return;
    }
    if (!formData.firmName.trim()) {
      setErrors({ firmName: 'Firm Name is required' });
      return;
    }
    if (formData.githubUrl && formData.githubUrl.trim()) {
      const ghErr = validateUrl(formData.githubUrl, 'GitHub Profile URL', false);
      if (ghErr) {
        setErrors({ githubUrl: ghErr });
        return;
      }
    }

    try {
      setSaving(true);
      await profileService.updateEmployerProfile(currentUser.uid, formData);
      await refreshProfile();
      toast.success('Company profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="employer-profile-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Company Profile</h2>
          <p className="section-subtitle">
            Manage your firm's identification and primary contact details visible on Career Bridge.
          </p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '640px' }}>
        <form onSubmit={handleSubmit} noValidate>
          <ProfilePictureUploader
            name={formData.name || formData.firmName || currentUser?.email}
            profilePicUrl={userProfile?.profilePicUrl || ''}
            onUpload={handleProfilePicUpload}
            onRemove={handleProfilePicRemove}
            uploading={uploadingPic}
            title="Representative / Company Avatar"
          />

          <FormField
            label="Representative / Recruiter Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            error={errors.name}
          />

          <FormField
            label="Firm / Organization Name"
            name="firmName"
            value={formData.firmName}
            onChange={handleChange}
            required
            error={errors.firmName}
          />

          <FormField
            label="Contact Mobile"
            name="mobile"
            type="tel"
            value={formData.mobile}
            onChange={handleChange}
            required
            error={errors.mobile}
          />

          <FormField
            label="LinkedIn Profile URL"
            name="linkedIn"
            type="url"
            value={formData.linkedIn}
            onChange={handleChange}
            required
            error={errors.linkedIn}
          />

          <FormField
            label="GitHub Profile / Organization URL"
            name="githubUrl"
            type="url"
            placeholder="https://github.com/organization"
            value={formData.githubUrl}
            onChange={handleChange}
            error={errors.githubUrl}
            hint="Optional: share your company or personal GitHub profile"
          />

          <div className="form-group">
            <label className="form-label">Employer Email (Verified)</label>
            <input
              type="text"
              value={currentUser?.email || ''}
              disabled
              className="form-input"
              style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
            />
            <span className="form-hint">Email address cannot be changed directly for security audit compliance.</span>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={saving} className="btn btn-primary">
              <Save size={16} />
              <span>{saving ? 'Saving Updates...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployerProfile;
