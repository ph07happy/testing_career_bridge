import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader/Loader';
import {
  Briefcase,
  Users,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  Building2
} from 'lucide-react';
import './Employer.css';

export const EmployerDashboard = () => {
  const { currentUser, userProfile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEmployerData = async () => {
      if (!currentUser?.uid) return;
      try {
        setLoading(true);
        const [empJobs, empApps] = await Promise.all([
          jobService.getEmployerJobs(currentUser.uid),
          applicationService.getEmployerApplications(currentUser.uid)
        ]);
        setJobs(empJobs);
        setApplications(empApps);
      } catch (err) {
        console.error('Error fetching employer dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadEmployerData();
  }, [currentUser?.uid]);

  // Statistics calculations (Section 19)
  const totalPosted = jobs.length;
  const totalApplicants = applications.length;
  const activeJobs = jobs.filter((j) => j.status === 'Active').length;
  const closedOrExpired = jobs.filter((j) => j.status === 'Closed' || j.status === 'Expired').length;

  if (loading) {
    return <Loader message="Loading Employer Dashboard..." />;
  }

  return (
    <div className="employer-dashboard-root animate-fade-in">
      {/* Top Welcome Banner */}
      <div className="dashboard-welcome-banner card">
        <div className="welcome-text-group">
          <div className="welcome-org-badge">
            <Building2 size={16} />
            <span>{userProfile?.firmName || 'Corporate Partner'}</span>
          </div>
          <h2 className="welcome-title">
            Welcome, {userProfile?.name || currentUser?.displayName || 'Employer'}!
          </h2>
          <p className="welcome-subtitle">
            Manage your vocational job profiles, review incoming candidate applications, and track hiring pipelines.
          </p>
        </div>

        <div className="welcome-cta-group">
          <Link to="/employer/post-job" className="btn btn-primary">
            <PlusCircle size={18} />
            <span>Post New Job Profile</span>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards per Section 19 */}
      <div className="stats-grid">
        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-primary">
            <Briefcase size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{totalPosted}</span>
            <span className="metric-title">Total Job Profiles Posted</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-success">
            <Users size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{totalApplicants}</span>
            <span className="metric-title">Total Applicants Received</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-info">
            <CheckCircle2 size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{activeJobs}</span>
            <span className="metric-title">Active Job Profiles</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-warning">
            <AlertCircle size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{closedOrExpired}</span>
            <span className="metric-title">Closed / Expired Profiles</span>
          </div>
        </div>
      </div>

      {/* Recent Applications Section */}
      <div className="dashboard-section card">
        <div className="section-header-compact">
          <h3 className="sub-title">Recent Candidate Applications</h3>
          <Link to="/employer/applications" className="view-link">
            <span>View All Applications ({applications.length})</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {applications.length > 0 ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Job Profile</th>
                  <th>Applied On</th>
                  <th>Status</th>
                  <th>Resume</th>
                </tr>
              </thead>
              <tbody>
                {applications.slice(0, 5).map((app) => (
                  <tr key={app.applicationId}>
                    <td>
                      <strong>{app.candidateName}</strong>
                      <span className="table-sub-text">{app.email}</span>
                    </td>
                    <td>{app.jobProfile}</td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <span className="badge badge-primary">{app.status}</span>
                    </td>
                    <td>
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="table-link"
                        >
                          <span>View CV</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-muted">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-table-state">
            <Users size={36} className="empty-icon" />
            <p>No candidate applications received yet.</p>
            <Link to="/employer/post-job" className="btn btn-outline btn-sm">
              Post a Job to Receive Applicants
            </Link>
          </div>
        )}
      </div>

      {/* Active Job Profiles Overview */}
      <div className="dashboard-section card">
        <div className="section-header-compact">
          <h3 className="sub-title">My Posted Job Profiles</h3>
          <Link to="/employer/jobs" className="view-link">
            <span>Manage All Jobs ({jobs.length})</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {jobs.length > 0 ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Title</th>
                  <th>Openings</th>
                  <th>Deadline</th>
                  <th>Applicants</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {jobs.slice(0, 5).map((job) => (
                  <tr key={job.jobId}>
                    <td>
                      <strong>{job.jobProfile}</strong>
                      <span className="table-sub-text">{job.jobId}</span>
                    </td>
                    <td>{job.openings}</td>
                    <td>{formatDate(job.deadline)}</td>
                    <td>
                      <strong>{job.applicationsCount || 0}</strong> applicants
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          job.status === 'Active'
                            ? 'badge-primary'
                            : job.status === 'Closed'
                            ? 'badge-warning'
                            : 'badge-error'
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-table-state">
            <Briefcase size={36} className="empty-icon" />
            <p>You haven't posted any job profiles yet.</p>
            <Link to="/employer/post-job" className="btn btn-primary btn-sm">
              Post Your First Opening
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerDashboard;
