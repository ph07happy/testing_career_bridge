import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import FormField from '../../components/FormField/FormField';
import SkillsInput from '../../components/SkillsInput/SkillsInput';
import { DEFAULT_SKILL_SUGGESTIONS } from '../../utils/constants';
import { useToast } from '../../components/Toast/Toast';
import {
  Briefcase,
  Users,
  Edit2,
  XCircle,
  Trash2,
  Search,
  PlusCircle,
  FileDown,
  AlertTriangle
} from 'lucide-react';
import './Employer.css';

export const MyJobs = () => {
  const { currentUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Edit Modal State
  const [editingJob, setEditingJob] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Close / Delete confirmation state
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'close' | 'delete', job }

  const toast = useToast();
  const navigate = useNavigate();

  const fetchJobs = async () => {
    if (!currentUser?.uid) return;
    try {
      setLoading(true);
      const data = await jobService.getEmployerJobs(currentUser.uid);
      setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
      toast.error('Failed to load your posted jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [currentUser?.uid]);

  const handleEditClick = (job) => {
    setEditingJob(job);
    setEditFormData({
      jobProfile: job.jobProfile || '',
      jobDescription: job.jobDescription || '',
      stipend: job.stipend || '',
      deadline: job.deadline || '',
      openings: job.openings || '1',
      skills: Array.isArray(job.skills) ? job.skills.join(', ') : job.skills || '',
      website: job.website || ''
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingJob) return;

    try {
      setSavingEdit(true);
      await jobService.updateJob(editingJob.jobId, {
        jobProfile: editFormData.jobProfile.trim(),
        jobDescription: editFormData.jobDescription.trim(),
        stipend: editFormData.stipend.trim(),
        deadline: editFormData.deadline,
        openings: parseInt(editFormData.openings, 10) || 1,
        skills: editFormData.skills.split(',').map((s) => s.trim()).filter(Boolean),
        website: (editFormData.website || '').trim()
      });

      toast.success('Job profile updated successfully!');
      setEditingJob(null);
      fetchJobs();
    } catch (err) {
      toast.error(err.message || 'Failed to update job profile.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, job } = confirmAction;

    try {
      if (type === 'close') {
        await jobService.closeJob(job.jobId);
        toast.success(`Job "${job.jobProfile}" has been closed.`);
      } else if (type === 'delete') {
        const hasApps = (job.applicationsCount || 0) > 0;
        const res = await jobService.deleteOrArchiveJob(job.jobId, hasApps);
        if (res.archived) {
          toast.info('Job had existing applications: safely archived and closed to protect candidate records.');
        } else {
          toast.success('Job profile deleted successfully.');
        }
      }
      setConfirmAction(null);
      fetchJobs();
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    }
  };

  const handleExportJobApplications = async (job) => {
    try {
      const apps = await applicationService.getJobApplications(job.jobId);
      if (apps.length === 0) {
        toast.info('No applications received for this job yet.');
        return;
      }
      applicationService.exportApplicationsToCsv(apps, `${job.jobProfile}_${job.jobId}`);
      toast.success('Candidate applications exported to CSV successfully.');
    } catch (err) {
      toast.error(err.message || 'Export failed.');
    }
  };

  const filtered = jobs.filter((job) => {
    const matchesSearch =
      job.jobProfile?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.jobId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <Loader message="Loading your job postings..." />;
  }

  return (
    <div className="my-jobs-root animate-fade-in">
      <div className="page-header-row">
        <div>
          <h2 className="section-title">My Posted Job Profiles</h2>
          <p className="section-subtitle">
            Manage your listings, review applicants, and control position lifecycles.
          </p>
        </div>
        <Link to="/employer/post-job" className="btn btn-primary btn-sm">
          <PlusCircle size={16} />
          <span>Post New Job</span>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="jobs-controls-card card">
        <div className="search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your jobs by title or Job ID..."
            className="jobs-search-input"
          />
        </div>

        <div className="filter-select-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Closed">Closed</option>
            <option value="Expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length > 0 ? (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Job Profile / ID</th>
                  <th>Stipend / CTC</th>
                  <th>Deadline</th>
                  <th>Openings</th>
                  <th>Applicants</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((job) => (
                  <tr key={job.jobId}>
                    <td>
                      <strong>{job.jobProfile}</strong>
                      <span className="table-sub-text">{job.jobId}</span>
                    </td>
                    <td>{job.stipend}</td>
                    <td>{formatDate(job.deadline)}</td>
                    <td>{job.openings}</td>
                    <td>
                      <Link
                        to={`/employer/applications?jobId=${job.jobId}`}
                        className="badge badge-info"
                        style={{ textDecoration: 'none' }}
                      >
                        <Users size={12} />
                        <span>{job.applicationsCount || 0} Applicants</span>
                      </Link>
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
                    <td>
                      <div className="table-action-btns">
                        <button
                          onClick={() => handleEditClick(job)}
                          className="table-icon-btn"
                          title="Edit Job"
                        >
                          <Edit2 size={16} />
                        </button>

                        <button
                          onClick={() => handleExportJobApplications(job)}
                          className="table-icon-btn"
                          title="Export Applicants CSV"
                        >
                          <FileDown size={16} />
                        </button>

                        {job.status === 'Active' && (
                          <button
                            onClick={() => setConfirmAction({ type: 'close', job })}
                            className="table-icon-btn text-warning"
                            title="Close Applications"
                          >
                            <XCircle size={16} />
                          </button>
                        )}

                        <button
                          onClick={() => setConfirmAction({ type: 'delete', job })}
                          className="table-icon-btn text-danger"
                          title="Delete or Archive Job"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-table-state" style={{ padding: '3.5rem 1.5rem' }}>
            <Briefcase size={44} className="empty-icon" />
            <p>No job postings match your criteria.</p>
            <Link to="/employer/post-job" className="btn btn-outline btn-sm">
              Post New Position
            </Link>
          </div>
        )}
      </div>

      {/* Edit Job Modal */}
      <Modal
        isOpen={Boolean(editingJob)}
        onClose={() => setEditingJob(null)}
        title={`Edit ${editingJob?.jobProfile}`}
        subtitle={`Job ID: ${editingJob?.jobId}`}
        maxWidth="620px"
      >
        <form onSubmit={handleSaveEdit}>
          <FormField
            label="Job Profile / Title"
            name="jobProfile"
            value={editFormData.jobProfile}
            onChange={(e) => setEditFormData({ ...editFormData, jobProfile: e.target.value })}
            required
          />

          <FormField
            label="Job Description"
            name="jobDescription"
            type="textarea"
            value={editFormData.jobDescription}
            onChange={(e) => setEditFormData({ ...editFormData, jobDescription: e.target.value })}
            required
            rows={4}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Stipend / CTC"
              name="stipend"
              value={editFormData.stipend}
              onChange={(e) => setEditFormData({ ...editFormData, stipend: e.target.value })}
              required
            />

            <FormField
              label="Application Deadline"
              name="deadline"
              type="date"
              value={editFormData.deadline}
              onChange={(e) => setEditFormData({ ...editFormData, deadline: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Openings"
              name="openings"
              type="number"
              min="1"
              value={editFormData.openings}
              onChange={(e) => setEditFormData({ ...editFormData, openings: e.target.value })}
              required
            />

            <FormField
              label="Website"
              name="website"
              value={editFormData.website}
              onChange={(e) => setEditFormData({ ...editFormData, website: e.target.value })}
            />
          </div>

          <SkillsInput
            label="Prerequisite Skills"
            name="skills"
            value={editFormData.skills}
            onChange={(e) => setEditFormData({ ...editFormData, skills: e.target.value })}
            suggestions={DEFAULT_SKILL_SUGGESTIONS}
            suggestionsTitle="Suggested Skills"
            required
          />

          <div className="modal-submit-actions">
            <button
              type="button"
              onClick={() => setEditingJob(null)}
              className="btn btn-ghost"
              disabled={savingEdit}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingEdit}>
              {savingEdit ? 'Saving Changes...' : 'Save Updates'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm Action Modal */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={confirmAction?.type === 'close' ? 'Close Job Profile' : 'Delete Job Profile'}
        maxWidth="480px"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ color: 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={32} />
            <span style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--primary-dark-blue)' }}>
              Please Confirm Action
            </span>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
            {confirmAction?.type === 'close'
              ? `Are you sure you want to close "${confirmAction?.job?.jobProfile}"? New applicants will not be able to submit applications.`
              : `Are you sure you want to delete "${confirmAction?.job?.jobProfile}"? ${
                  (confirmAction?.job?.applicationsCount || 0) > 0
                    ? 'This job has active applicants; it will be archived safely to preserve candidate application records.'
                    : 'This action cannot be undone.'
                }`}
          </p>

          <div className="modal-submit-actions">
            <button onClick={() => setConfirmAction(null)} className="btn btn-ghost">
              Cancel
            </button>
            <button
              onClick={handleConfirmAction}
              className={`btn ${confirmAction?.type === 'close' ? 'btn-warning' : 'btn-danger'}`}
            >
              {confirmAction?.type === 'close' ? 'Close Position' : 'Confirm Delete / Archive'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MyJobs;
