import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { profileService } from '../../services/profileService';
import { useToast } from '../../components/Toast/Toast';
import { formatDate } from '../../utils/formatters';
import { RESUME_CONFIG, STORAGE_CONFIG } from '../../utils/constants';
import Modal from '../../components/Modal/Modal';
import {
  FileText,
  Upload,
  Trash2,
  ExternalLink,
  AlertTriangle,
  FileCheck,
  CheckCircle2
} from 'lucide-react';
import './Applicant.css';

export const Resumes = () => {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const resumes = userProfile?.resumes || [];
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleteTargetResume, setDeleteTargetResume] = useState(null);
  const toast = useToast();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file to upload.');
      return;
    }

    if (resumes.length >= RESUME_CONFIG.MAX_COUNT) {
      toast.error(`You have reached the maximum limit of ${RESUME_CONFIG.MAX_COUNT} resumes. Please delete one first.`);
      return;
    }

    try {
      setUploading(true);
      await profileService.uploadCandidateResume(currentUser.uid, selectedFile, resumes, {
        userName: userProfile?.name || currentUser?.displayName || 'Applicant',
        driveFolderId: userProfile?.driveFolderId || ''
      });
      await refreshProfile();
      toast.success(`Resume "${selectedFile.name}" uploaded successfully!`);
      setSelectedFile(null);
      // Reset input element
      const fileInput = document.getElementById('resume-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      console.error('Resume upload error:', err);
      toast.error(err.message || 'Failed to upload resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetResume) return;
    try {
      await profileService.deleteCandidateResume(currentUser.uid, deleteTargetResume.id, resumes);
      await refreshProfile();
      toast.success('Resume deleted successfully.');
      setDeleteTargetResume(null);
    } catch (err) {
      toast.error('Failed to delete resume.');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) {
      return `${Math.round(bytes / 1024)} KB`;
    }
    return `${mb.toFixed(2)} MB`;
  };

  return (
    <div className="resumes-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Resume &amp; CV Management</h2>
          <p className="section-subtitle">
            Store up to <strong>4 tailored resumes</strong> to target distinct vocational avenues across District 3011.
            {STORAGE_CONFIG.PROVIDER === 'gdrive' && (
              <> Files are saved in your dedicated <code>applicant/</code> subfolder in temporary Google Drive storage.</>
            )}
          </p>
        </div>
      </div>

      {/* Upload Box Card */}
      <div className="card resume-upload-card">
        <div className="upload-header">
          <Upload size={22} className="upload-icon" />
          <div>
            <h3 className="upload-card-title">Upload a New Resume / CV</h3>
            <p className="upload-card-subtitle">
              Accepted formats: <strong>PDF, DOC, DOCX</strong> &bull; Max file size: <strong>5 MB</strong>
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload} className="resume-upload-form">
          <div className="upload-dropzone">
            <input
              id="resume-file-input"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              disabled={uploading || resumes.length >= RESUME_CONFIG.MAX_COUNT}
              className="file-native-input"
            />
            <div className="dropzone-inner">
              <FileCheck size={36} className="dropzone-icon" />
              {selectedFile ? (
                <div className="file-selected-info">
                  <strong>Selected: {selectedFile.name}</strong>
                  <span>({formatFileSize(selectedFile.size)})</span>
                </div>
              ) : (
                <div className="dropzone-text">
                  <span className="dropzone-cta">Click or browse to choose your resume file</span>
                  <span className="dropzone-hint">PDF or Word documents only</span>
                </div>
              )}
            </div>
          </div>

          <div className="upload-actions-row">
            <span className="resumes-quota-pill">
              Capacity: <strong>{resumes.length} / {RESUME_CONFIG.MAX_COUNT} Resumes Uploaded</strong>
            </span>

            <button
              type="submit"
              disabled={uploading || !selectedFile || resumes.length >= RESUME_CONFIG.MAX_COUNT}
              className="btn btn-primary"
            >
              <Upload size={16} />
              <span>{uploading ? 'Securing & Uploading...' : 'Upload Selected Resume'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Current Resumes List */}
      <div className="resumes-list-section">
        <h3 className="sub-title" style={{ marginBottom: '1rem' }}>
          Your Uploaded Resumes ({resumes.length})
        </h3>

        {resumes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {resumes.map((resume) => (
              <div key={resume.id} className="card resume-item-card">
                <div className="resume-item-main">
                  <div className="resume-icon-badge">
                    <FileText size={24} />
                  </div>
                  <div className="resume-meta">
                    <h4 className="resume-title">{resume.fileName}</h4>
                    <div className="resume-sub-info">
                      <span>Size: {formatFileSize(resume.fileSize)}</span>
                      <span>&bull;</span>
                      <span>Uploaded: {formatDate(resume.uploadedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="resume-actions">
                  <a
                    href={resume.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <span>View / Download</span>
                    <ExternalLink size={14} />
                  </a>

                  <button
                    onClick={() => setDeleteTargetResume(resume)}
                    className="btn btn-ghost btn-sm text-danger"
                    title="Delete resume"
                  >
                    <Trash2 size={16} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
            <FileText size={40} className="empty-icon" />
            <h4 style={{ marginTop: '0.75rem', color: 'var(--primary-dark-blue)' }}>
              No Resumes Uploaded Yet
            </h4>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              Upload your resume above so you can quickly attach it when applying for opportunities.
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTargetResume)}
        onClose={() => setDeleteTargetResume(null)}
        title="Delete Resume"
        maxWidth="440px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ color: 'var(--color-error)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={32} />
            <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
              Confirm Resume Deletion
            </span>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
            Are you sure you want to delete <strong>"{deleteTargetResume?.fileName}"</strong>?
            This will permanently remove the file from secure storage.
          </p>

          <div className="modal-submit-actions">
            <button onClick={() => setDeleteTargetResume(null)} className="btn btn-ghost">
              Cancel
            </button>
            <button onClick={handleConfirmDelete} className="btn btn-danger">
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Resumes;
