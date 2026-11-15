import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader/Loader';
import JobCard from '../../components/JobCard/JobCard';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Search,
  ArrowRight,
  ExternalLink,
  GraduationCap
} from 'lucide-react';
import './JobFinder.css';

export const JobFinderDashboard = () => {
  const { currentUser, userProfile } = useAuth();
  const [applications, setApplications] = useState([]);
  const [recentEightHourJobs, setRecentEightHourJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!currentUser?.uid) return;
      try {
        setLoading(true);
        const [candidateApps, eightHourJobs] = await Promise.all([
          applicationService.getCandidateApplications(currentUser.uid),
          jobService.getRecentEightHourJobs()
        ]);
        setApplications(candidateApps);
        setRecentEightHourJobs(eightHourJobs);
      } catch (err) {
        console.error('Error loading candidate dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, [currentUser?.uid]);

  // Statistics calculations (Section 29)
  const totalApplications = applications.length;
  const activeApplications = applications.filter(
    (a) => a.status !== 'Rejected' && a.status !== 'Withdrawn'
  ).length;
  const resumesCount = userProfile?.resumes?.length || 0;

  if (loading) {
    return <Loader message="Loading Job Finder Dashboard..." />;
  }

  return (
    <div className="jobfinder-dashboard-root animate-fade-in">
      {/* Welcome Banner */}
      <div className="dashboard-welcome-banner card">
        <div className="welcome-text-group">
          <div className="welcome-org-badge">
            <GraduationCap size={16} />
            <span>Aspiring Professional Portal</span>
          </div>
          <h2 className="welcome-title">
            Hello, {userProfile?.name || currentUser?.displayName || 'Job Seeker'}!
          </h2>
          <p className="welcome-subtitle">
            Track your submitted applications, inspect status movements, and discover openings posted recently.
          </p>
        </div>

        <div className="welcome-cta-group">
          <Link to="/jobs" className="btn btn-primary">
            <Search size={18} />
            <span>Browse Opportunities</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row per Section 29 */}
      <div className="stats-grid">
        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-primary">
            <Briefcase size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{activeApplications}</span>
            <span className="metric-title">Active Applications</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-success">
            <CheckCircle2 size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{totalApplications}</span>
            <span className="metric-title">Total Applications</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-info">
            <FileText size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{resumesCount} / 4</span>
            <span className="metric-title">Uploaded Resumes</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-warning">
            <Clock size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{recentEightHourJobs.length}</span>
            <span className="metric-title">New in Last 8 Hours</span>
          </div>
        </div>
      </div>

      {/* Section: Jobs Posted in Last 8 Hours (Section 29) */}
      <div className="dashboard-section card">
        <div className="section-header-compact">
          <div>
            <h3 className="sub-title">Jobs Posted in Last 8 Hours</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Openings published or made available in the past 8 hours
            </p>
          </div>
          <Link to="/jobs" className="view-link">
            <span>View All Jobs</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {recentEightHourJobs.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {recentEightHourJobs.slice(0, 4).map((job) => (
              <JobCard
                key={job.jobId}
                job={job}
                hasApplied={applications.some((a) => a.jobId === job.jobId)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-eight-hour-callout">
            <Clock size={28} />
            <span>No new job profiles have been published during the past 8 hours. Check out our active catalog!</span>
          </div>
        )}
      </div>

      {/* Recent Applications Section */}
      <div className="dashboard-section card">
        <div className="section-header-compact">
          <h3 className="sub-title">Recent Applications Submitted</h3>
          <Link to="/job-finder/applications" className="view-link">
            <span>View All ({applications.length})</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {applications.length > 0 ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Title &amp; ID</th>
                  <th>Company</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Resume Used</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 6).map((app) => (
                  <tr key={app.applicationId}>
                    <td>
                      <strong>{app.jobProfile}</strong>
                      <span className="table-sub-text">App ID: {app.applicationId}</span>
                    </td>
                    <td>{app.companyName}</td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <span
                        className={`badge ${
                          app.status === 'Selected'
                            ? 'badge-success'
                            : app.status === 'Shortlisted' || app.status === 'Interview'
                            ? 'badge-info'
                            : app.status === 'Under Review'
                            ? 'badge-warning'
                            : app.status === 'Rejected' || app.status === 'Withdrawn'
                            ? 'badge-error'
                            : 'badge-primary'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td>
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="table-link"
                        >
                          <span>{app.resumeName || 'View Resume'}</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-muted">Uploaded File</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-table-state">
            <Briefcase size={36} className="empty-icon" />
            <p>You have not applied for any jobs yet.</p>
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Explore Active Openings
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobFinderDashboard;
