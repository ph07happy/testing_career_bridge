import React, { useRef, useState } from 'react';
import { Camera, Trash2, Upload } from 'lucide-react';
import './ProfilePictureUploader.css';

export const ProfilePictureUploader = ({
  name = 'User',
  profilePicUrl = '',
  onUpload,
  onRemove,
  uploading = false,
  title = 'Profile Picture',
  subtitle = 'JPG, PNG, or WEBP • Max 2 MB'
}) => {
  const inputRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError(false);
    await onUpload?.(file);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const initial = (name || 'U').trim().charAt(0).toUpperCase();
  const showImage = Boolean(profilePicUrl) && !imgError;

  return (
    <div className="profile-pic-uploader">
      <div className="profile-pic-preview">
        {showImage ? (
          <img
            src={profilePicUrl}
            alt={`${name}'s profile`}
            className="profile-pic-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="profile-pic-fallback" aria-hidden="true">
            {initial}
          </div>
        )}
      </div>

      <div className="profile-pic-controls">
        <div className="profile-pic-heading">
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </div>

        <div className="profile-pic-buttons">
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="profile-pic-hidden-input"
            id="profile-pic-file-input"
          />
          <label
            htmlFor="profile-pic-file-input"
            className={`btn btn-outline btn-sm ${uploading ? 'is-disabled' : ''}`}
          >
            {uploading ? <Upload size={14} /> : <Camera size={14} />}
            <span>{uploading ? 'Uploading...' : profilePicUrl ? 'Change Photo' : 'Upload Photo'}</span>
          </label>

          {profilePicUrl && (
            <button
              type="button"
              onClick={onRemove}
              disabled={uploading}
              className="btn btn-ghost btn-sm text-danger"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePictureUploader;
