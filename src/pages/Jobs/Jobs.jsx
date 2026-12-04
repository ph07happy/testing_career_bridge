import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import useJobs from '../../hooks/useJobs';
import JobCard from '../../components/JobCard/JobCard';
import Modal from '../../components/Modal/Modal';
import Loader from '../../components/Loader/Loader';
import { useToast } from '../../components/Toast/Toast';
import { applicationService } from '../../services/applicationService';
import { Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, Briefcase } from 'lucide-react';
import confetti from 'canvas-confetti';
import './Jobs.css';

export const Jobs = () => {
  const {
    loading,
    error,
    paginatedJobs,
    filteredJobs,
    allSkills,
    searchTerm,
    setSearchTerm,
    selectedSkill,
    setSelectedSkill,
    sortBy,
    setSortBy,
    currentPage,
    totalPages,
    goToPage
  } = useJobs();

  const { isAuthenticated, isEmployer, userProfile, currentUser, openAuthPopup } = useAuth();
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [applying, setApplying] = useState(false);
  const toast = useToast();

  const handleApplyClick = (job) => {
    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }
    if (isEmployer) {
      toast.warning('Employers cannot apply for jobs. Please log in as an Applicant.');
      return;
    }
    setSelectedJobForApply(job);
    if (userProfile?.resumes && userProfile.resumes.length > 0) {
      setSelectedResumeId(userProfile.resumes[0].id);
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      toast.error('Please choose one of your uploaded resumes.');
      return;
    }

    const resumeObj = userProfile?.resumes?.find((r) => r.id === selectedResumeId);
    if (!resumeObj) {
      toast.error('Resume selection could not be verified.');
      return;
    }

    try {
      setApplying(true);
      await applicationService.submitApplication(currentUser, userProfile, selectedJobForApply, {
        selectedResume: resumeObj,
        name: userProfile?.name || currentUser?.displayName,
        email: currentUser?.email,
        mobile: userProfile?.mobile,
        skills: userProfile?.skills,
        portfolioUrl: userProfile?.portfolioUrl,
        linkedInUrl: userProfile?.linkedInUrl,
        githubUrl: userProfile?.githubUrl
      });

      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {}

      toast.success(`Application submitted successfully for ${selectedJobForApply.jobProfile}!`);
      setSelectedJobForApply(null);
    } catch (err) {
      toast.error(err.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="jobs-page-root">
      {/* Header */}
      <section className="jobs-header-section">
        <div className="container">
          <h1 className="section-title">Explore Career Opportunities</h1>
          <p className="section-subtitle">
            Browse verified internships, entry-level positions, and professional opportunities curated by Rotaract District 3011.
          </p>

          {/* Search & Filter Bar */}
          <div className="jobs-controls-card card">
            <div className="search-input-wrap">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by role, firm, keywords, or skill..."
                className="jobs-search-input"
              />
            </div>

            <div className="filters-row">
              {/* Skill Filter */}
              <div className="filter-select-wrap">
                <Filter size={15} />
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="filter-select"
                >
                  <option value="ALL">All Skills</option>
                  {allSkills.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div className="filter-select-wrap">
                <ArrowUpDown size={15} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="newest">Newest First</option>
                  <option value="deadline">Closest Deadline</option>
                  <option value="openings">Most Openings</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Jobs Listing */}
      <section className="jobs-list-section">
        <div className="container">
          <div className="jobs-count-banner">
            <span>Showing <strong>{filteredJobs.length}</strong> available opportunities</span>
          </div>

          {loading ? (
            <Loader message="Loading available positions..." />
          ) : error ? (
            <div className="card text-center" style={{ padding: '3rem' }}>
              <p style={{ color: 'var(--color-error)' }}>{error}</p>
            </div>
          ) : paginatedJobs.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-6 jobs-cards-grid">
                {paginatedJobs.map((job) => (
                  <JobCard
                    key={job.jobId}
                    job={job}
                    onApply={handleApplyClick}
                    isEmployer={isEmployer}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="pagination-bar">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn btn-outline btn-sm"
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  <span className="pagination-page-info">
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                  </span>

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="btn btn-outline btn-sm"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="no-jobs-found card text-center">
              <Briefcase size={48} className="no-jobs-icon" />
              <h3>No matching jobs found</h3>
              <p>Try adjusting your search criteria or clear active skill filters.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedSkill('ALL');
                }}
                className="btn btn-outline"
                style={{ marginTop: '1rem' }}
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Application Modal (Section 32) */}
      <Modal
        isOpen={Boolean(selectedJobForApply)}
        onClose={() => setSelectedJobForApply(null)}
        title={`Apply for ${selectedJobForApply?.jobProfile}`}
        subtitle={`at ${selectedJobForApply?.firmName} &bull; Stipend: ${selectedJobForApply?.stipend}`}
      >
        <form onSubmit={handleSubmitApplication} className="application-form">
          <div className="applicant-summary-box">
            <p><strong>Candidate:</strong> {userProfile?.name || currentUser?.displayName || 'Applicant'}</p>
            <p><strong>Email:</strong> {currentUser?.email}</p>
            <p><strong>Mobile:</strong> {userProfile?.mobile || 'Not set'}</p>
          </div>

          <div className="form-group">
            <label className="form-label">
              <span>Select Resume / CV from your Profile <span className="required-mark">*</span></span>
            </label>
            {userProfile?.resumes && userProfile.resumes.length > 0 ? (
              <div className="resume-select-list">
                {userProfile.resumes.map((resume) => (
                  <label
                    key={resume.id}
                    className={`resume-select-card ${selectedResumeId === resume.id ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="jobApplicationResume"
                      value={resume.id}
                      checked={selectedResumeId === resume.id}
                      onChange={() => setSelectedResumeId(resume.id)}
                    />
                    <div className="resume-select-meta">
                      <span className="resume-name">{resume.fileName}</span>
                      <span className="resume-date">
                        Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <div className="no-resume-alert">
                <p>You have not uploaded any resumes to your profile yet.</p>
                <Link to="/applicant/resumes" className="btn btn-outline btn-sm">
                  Upload Resume First
                </Link>
              </div>
            )}
          </div>

          <div className="modal-submit-actions">
            <button
              type="button"
              onClick={() => setSelectedJobForApply(null)}
              className="btn btn-ghost"
              disabled={applying}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={applying || !selectedResumeId}
            >
              {applying ? 'Submitting Application...' : 'Confirm & Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Jobs;
