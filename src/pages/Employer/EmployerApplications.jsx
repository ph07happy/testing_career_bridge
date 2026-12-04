import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import ApplicationCard from '../../components/ApplicationCard/ApplicationCard';
import Loader from '../../components/Loader/Loader';
import { useToast } from '../../components/Toast/Toast';
import { APPLICATION_STATUS } from '../../utils/constants';
import {
  Users,
  Search,
  Filter,
  FileDown,
  ArrowUpDown,
  Briefcase,
  CheckCircle2
} from 'lucide-react';
import './Employer.css';

export const EmployerApplications = () => {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const targetJobId = searchParams.get('jobId');

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(targetJobId || 'ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);

  const toast = useToast();

  const loadData = async () => {
    if (!currentUser?.uid) return;
    try {
      setLoading(true);
      const [empApps, empJobs] = await Promise.all([
        applicationService.getEmployerApplications(currentUser.uid),
        jobService.getEmployerJobs(currentUser.uid)
      ]);
      setApplications(empApps);
      setJobs(empJobs);
    } catch (err) {
      console.error('Error loading employer applications:', err);
      toast.error('Failed to load candidate applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser?.uid]);

  // Handle application status update
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await applicationService.updateApplicationStatus(applicationId, newStatus);
      setApplications((prev) =>
        prev.map((app) => (app.applicationId === applicationId ? { ...app, status: newStatus } : app))
      );
      toast.success(`Application status updated to "${newStatus}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  // Export filtered applications to CSV (Section 25)
  const handleExportCsv = () => {
    try {
      const targetJob = jobs.find((j) => j.jobId === selectedJobId);
      const title = targetJob ? `${targetJob.jobProfile}_applicants` : 'all_candidates';
      applicationService.exportApplicationsToCsv(filteredApplications, title);
      toast.success('Applications exported successfully.');
    } catch (err) {
      toast.error(err.message || 'Export error.');
    }
  };

  // Filter & sort logic
  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (selectedJobId !== 'ALL') {
      result = result.filter((a) => a.jobId === selectedJobId);
    }

    if (statusFilter !== 'ALL') {
      result = result.filter((a) => a.status === statusFilter);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (a) =>
          a.candidateName?.toLowerCase().includes(term) ||
          a.email?.toLowerCase().includes(term) ||
          a.jobProfile?.toLowerCase().includes(term) ||
          a.applicationId?.toLowerCase().includes(term)
      );
    }

    result.sort((a, b) => {
      if (sortBy === 'name') {
        return (a.candidateName || '').localeCompare(b.candidateName || '');
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return result;
  }, [applications, selectedJobId, statusFilter, searchTerm, sortBy]);

  // Calculate today's applications count (Section 24)
  const applicationsToday = useMemo(() => {
    const today = new Date().toDateString();
    return applications.filter((a) => new Date(a.createdAt).toDateString() === today).length;
  }, [applications]);

  if (loading) {
    return <Loader message="Loading candidate applications..." />;
  }

  return (
    <div className="employer-applications-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">Candidate Applications</h2>
          <p className="section-subtitle">
            Review applicant credentials, inspect resumes, and update stages across your positions.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={filteredApplications.length === 0}
          className="btn btn-outline btn-sm"
        >
          <FileDown size={16} />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Metrics Row (Section 24) */}
      <div className="stats-grid">
        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-primary">
            <Users size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{applications.length}</span>
            <span className="metric-title">Total Applications Received</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-info">
            <CheckCircle2 size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{applicationsToday}</span>
            <span className="metric-title">Applications Received Today</span>
          </div>
        </div>

        <div className="card stat-metric-card">
          <div className="metric-icon-wrap icon-success">
            <Briefcase size={22} />
          </div>
          <div className="metric-details">
            <span className="metric-number">{jobs.length}</span>
            <span className="metric-title">Total Active Jobs</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="jobs-controls-card card">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search candidate name, email, or application ID..."
            className="jobs-search-input"
          />
        </div>

        <div className="filters-row">
          {/* Job Filter */}
          <div className="filter-select-wrap">
            <Briefcase size={15} />
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">All Jobs ({jobs.length})</option>
              {jobs.map((job) => (
                <option key={job.jobId} value={job.jobId}>
                  {job.jobProfile}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="filter-select-wrap">
            <Filter size={15} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="filter-select"
            >
              <option value="ALL">All Statuses</option>
              {Object.values(APPLICATION_STATUS).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="filter-select-wrap">
            <ArrowUpDown size={15} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="name">Candidate Name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applications List */}
      <div className="applications-container">
        <div className="jobs-count-banner">
          <span>Showing <strong>{filteredApplications.length}</strong> matching candidate records</span>
        </div>

        {filteredApplications.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredApplications.map((app) => (
              <ApplicationCard
                key={app.applicationId}
                application={app}
                isEmployer={true}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3.5rem 1.5rem' }}>
            <Users size={44} className="empty-icon" />
            <h3 style={{ marginTop: '0.75rem', color: 'var(--primary-dark-blue)' }}>
              No applications match your filter
            </h3>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Try selecting a different job profile or clearing status filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployerApplications;
