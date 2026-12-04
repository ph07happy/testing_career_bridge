import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { applicationService } from '../../services/applicationService';
import ApplicationCard from '../../components/ApplicationCard/ApplicationCard';
import Loader from '../../components/Loader/Loader';
import { useToast } from '../../components/Toast/Toast';
import { APPLICATION_STATUS } from '../../utils/constants';
import { Briefcase, Filter, Search } from 'lucide-react';
import './Applicant.css';

export const MyApplications = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const toast = useToast();

  const fetchApplications = async () => {
    if (!currentUser?.uid) return;
    try {
      setLoading(true);
      const data = await applicationService.getCandidateApplications(currentUser.uid);
      setApplications(data);
    } catch (err) {
      console.error('Error fetching applications:', err);
      toast.error('Failed to load your submitted applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [currentUser?.uid]);

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) {
      return;
    }
    try {
      await applicationService.withdrawApplication(applicationId);
      toast.info('Application withdrawn.');
      setApplications((prev) =>
        prev.map((a) => (a.applicationId === applicationId ? { ...a, status: 'Withdrawn' } : a))
      );
    } catch (err) {
      toast.error('Failed to withdraw application.');
    }
  };

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.jobProfile?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicationId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loader message="Loading your submitted applications..." />;
  }

  return (
    <div className="my-applications-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">My Job Applications</h2>
          <p className="section-subtitle">
            Monitor review stages, interview schedules, and status updates for opportunities you have applied for.
          </p>
        </div>
        <Link to="/jobs" className="btn btn-primary btn-sm">
          <span>Browse More Openings</span>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="jobs-controls-card card">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by job title, firm name, or Application ID..."
            className="jobs-search-input"
          />
        </div>

        <div className="filter-select-wrap">
          <Filter size={15} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="ALL">All Application Statuses</option>
            {Object.values(APPLICATION_STATUS).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="applications-list-wrap">
        <div className="jobs-count-banner">
          <span>Showing <strong>{filtered.length}</strong> submitted application records</span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map((app) => (
              <ApplicationCard
                key={app.applicationId}
                application={app}
                isEmployer={false}
                onWithdraw={handleWithdraw}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3.5rem 1.5rem' }}>
            <Briefcase size={44} className="empty-icon" />
            <h3 style={{ marginTop: '0.75rem', color: 'var(--primary-dark-blue)' }}>
              No applications found
            </h3>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Explore the job board and submit your profile for available positions.
            </p>
            <Link to="/jobs" className="btn btn-outline btn-sm" style={{ marginTop: '1rem' }}>
              Explore Jobs Board
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyApplications;
