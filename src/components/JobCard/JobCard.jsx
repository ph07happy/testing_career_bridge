import React from 'react';
import { formatDate, isDeadlineExpired } from '../../utils/formatters';
import { Building2, Calendar, DollarSign, Users, ExternalLink, ArrowRight } from 'lucide-react';
import { isSafeExternalUrl } from '../../utils/security';
import './JobCard.css';

export const JobCard = ({ job, onApply, hasApplied = false, isEmployer = false, onManage }) => {
  const expired = isDeadlineExpired(job.deadline) || job.status === 'Expired';
  const closed = job.status === 'Closed';
  const canApply = !expired && !closed && !hasApplied && !isEmployer;

  return (
    <article className="job-card-root card card-hover">
      {/* Top Header: Company & Status */}
      <div className="job-card-top">
        <div className="job-company-badge">
          <Building2 size={16} />
          <span>{job.firmName}</span>
        </div>
        <div className="job-status-badges">
          {hasApplied && <span className="badge badge-success">Applied</span>}
          {expired ? (
            <span className="badge badge-error">Expired</span>
          ) : closed ? (
            <span className="badge badge-warning">Closed</span>
          ) : (
            <span className="badge badge-primary">Active</span>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="job-card-title">{job.jobProfile}</h3>
      <p className="job-card-desc">{job.jobDescription}</p>

      {/* Meta Grid: Stipend, Openings, Deadline */}
      <div className="job-card-meta-grid">
        <div className="job-meta-item" title="Stipend / Compensation">
          <DollarSign size={16} className="job-meta-icon" />
          <span>{job.stipend}</span>
        </div>
        <div className="job-meta-item" title="Number of Openings">
          <Users size={16} className="job-meta-icon" />
          <span>{job.openings} {job.openings === 1 ? 'Opening' : 'Openings'}</span>
        </div>
        <div className="job-meta-item" title="Application Deadline">
          <Calendar size={16} className="job-meta-icon" />
          <span>Deadline: {formatDate(job.deadline)}</span>
        </div>
      </div>

      {/* Skills list */}
      {job.skills && job.skills.length > 0 && (
        <div className="job-card-skills">
          {job.skills.map((skill, index) => (
            <span key={index} className="job-skill-tag">
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Footer Actions */}
      <div className="job-card-footer">
        {job.website && isSafeExternalUrl(job.website) ? (
          <a
            href={job.website}
            target="_blank"
            rel="noopener noreferrer"
            className="job-website-link"
          >
            <span>Visit Website</span>
            <ExternalLink size={13} />
          </a>
        ) : (
          <span className="job-id-code">ID: {job.jobId}</span>
        )}

        <div className="job-card-cta">
          {isEmployer ? (
            <button
              onClick={() => onManage && onManage(job)}
              className="btn btn-outline btn-sm"
            >
              Manage Job
            </button>
          ) : (
            <button
              onClick={() => onApply && onApply(job)}
              disabled={!canApply}
              className={`btn btn-sm ${canApply ? 'btn-primary' : 'btn-outline'}`}
            >
              {hasApplied ? (
                'Already Applied'
              ) : expired ? (
                'Deadline Expired'
              ) : closed ? (
                'Position Closed'
              ) : (
                <>
                  <span>Apply Now</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default JobCard;
