import React from 'react';
import { formatDate } from '../../utils/formatters';
import { APPLICATION_STATUS } from '../../utils/constants';
import { FileText, ExternalLink, Calendar, Mail, Phone } from 'lucide-react';
import './ApplicationCard.css';

export const ApplicationCard = ({
  application,
  isEmployer = false,
  onStatusChange,
  onWithdraw
}) => {
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case APPLICATION_STATUS.SELECTED:
        return 'badge-success';
      case APPLICATION_STATUS.SHORTLISTED:
      case APPLICATION_STATUS.INTERVIEW:
        return 'badge-info';
      case APPLICATION_STATUS.UNDER_REVIEW:
        return 'badge-warning';
      case APPLICATION_STATUS.REJECTED:
      case APPLICATION_STATUS.WITHDRAWN:
        return 'badge-error';
      default:
        return 'badge-primary';
    }
  };

  return (
    <div className="application-card card">
      <div className="app-card-header">
        <div>
          <span className="app-id-pill">ID: {application.applicationId}</span>
          <h4 className="app-card-title">
            {isEmployer ? application.candidateName : application.jobProfile}
          </h4>
          <p className="app-card-subtitle">
            {isEmployer ? `Applied for ${application.jobProfile}` : application.companyName}
          </p>
        </div>
        <span className={`badge ${getStatusBadgeClass(application.status)}`}>
          {application.status}
        </span>
      </div>

      <div className="app-card-body">
        <div className="app-meta-row">
          <span className="app-meta-item">
            <Calendar size={15} />
            <span>Applied: {formatDate(application.createdAt)}</span>
          </span>
          {isEmployer && application.email && (
            <span className="app-meta-item">
              <Mail size={15} />
              <a href={`mailto:${application.email}`}>{application.email}</a>
            </span>
          )}
          {isEmployer && application.mobile && (
            <span className="app-meta-item">
              <Phone size={15} />
              <a href={`tel:${application.mobile}`}>{application.mobile}</a>
            </span>
          )}
        </div>

        {/* Skills */}
        {application.skills && application.skills.length > 0 && (
          <div className="app-skills-row">
            {(Array.isArray(application.skills) ? application.skills : [application.skills]).map(
              (skill, idx) => (
                <span key={idx} className="app-skill-chip">
                  {skill}
                </span>
              )
            )}
          </div>
        )}

        {/* Links */}
        <div className="app-links-row">
          {application.resumeUrl && (
            <a
              href={application.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="app-doc-link"
            >
              <FileText size={15} />
              <span>{application.resumeName || 'View Resume / CV'}</span>
              <ExternalLink size={12} />
            </a>
          )}
          {application.portfolioUrl && application.portfolioUrl !== 'N/A' && (
            <a
              href={application.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="app-doc-link"
            >
              <span>Portfolio</span>
              <ExternalLink size={12} />
            </a>
          )}
          {application.linkedInUrl && application.linkedInUrl !== 'N/A' && (
            <a
              href={application.linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="app-doc-link"
            >
              <span>LinkedIn</span>
              <ExternalLink size={12} />
            </a>
          )}
          {application.githubUrl && application.githubUrl !== 'N/A' && (
            <a
              href={application.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="app-doc-link"
            >
              <span>GitHub</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>

      <div className="app-card-footer">
        {isEmployer ? (
          <div className="app-status-control">
            <label htmlFor={`status-${application.applicationId}`} className="status-control-label">
              Update Status:
            </label>
            <select
              id={`status-${application.applicationId}`}
              value={application.status}
              onChange={(e) => onStatusChange && onStatusChange(application.applicationId, e.target.value)}
              className="form-select status-select"
            >
              <option value={APPLICATION_STATUS.APPLIED}>Applied</option>
              <option value={APPLICATION_STATUS.UNDER_REVIEW}>Under Review</option>
              <option value={APPLICATION_STATUS.SHORTLISTED}>Shortlisted</option>
              <option value={APPLICATION_STATUS.INTERVIEW}>Interview</option>
              <option value={APPLICATION_STATUS.SELECTED}>Selected</option>
              <option value={APPLICATION_STATUS.REJECTED}>Rejected</option>
            </select>
          </div>
        ) : (
          <div className="app-candidate-actions">
            {application.status !== APPLICATION_STATUS.WITHDRAWN &&
              application.status !== APPLICATION_STATUS.REJECTED && (
                <button
                  onClick={() => onWithdraw && onWithdraw(application.applicationId)}
                  className="btn btn-ghost btn-sm text-danger"
                >
                  Withdraw Application
                </button>
              )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationCard;
