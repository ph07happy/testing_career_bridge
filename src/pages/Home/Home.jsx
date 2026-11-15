import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import RotaryWheel from '../../components/RotaryWheel/RotaryWheel';
import JobCard from '../../components/JobCard/JobCard';
import Modal from '../../components/Modal/Modal';
import FormField from '../../components/FormField/FormField';
import { useToast } from '../../components/Toast/Toast';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { ROTARACT_DISTRICT_URL } from '../../utils/constants';
import confetti from 'canvas-confetti';
import {
  Briefcase,
  Building2,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Clock,
  Compass,
  FileCheck
} from 'lucide-react';
import './Home.css';

export const Home = () => {
  const { isAuthenticated, isEmployer, isJobFinder, userProfile, currentUser, openAuthPopup } = useAuth();
  const [recentEightHourJobs, setRecentEightHourJobs] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [curtainActive, setCurtainActive] = useState(false);

  // Application Modal state
  const [selectedJobForApply, setSelectedJobForApply] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [applying, setApplying] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeJobs = async () => {
      try {
        setLoadingJobs(true);
        const [eightHour, allActive] = await Promise.all([
          jobService.getRecentEightHourJobs(),
          jobService.getActiveJobs()
        ]);
        setRecentEightHourJobs(eightHour);
        setFeaturedJobs(allActive.slice(0, 4));
      } catch (err) {
        console.warn('Error fetching homepage jobs:', err);
      } finally {
        setLoadingJobs(false);
      }
    };
    fetchHomeJobs();
  }, []);

  const triggerCurtainAnimation = () => {
    setCurtainActive(true);
    setTimeout(() => {
      setCurtainActive(false);
    }, 1200);
  };

  const handleApplyClick = (job) => {
    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }
    if (isEmployer) {
      toast.warning('Employers cannot apply for jobs. Please log in as a Job Finder.');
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
      toast.error('Please select a resume or upload one from your profile.');
      return;
    }

    const resumeObj = userProfile?.resumes?.find((r) => r.id === selectedResumeId);
    if (!resumeObj) {
      toast.error('Selected resume could not be verified. Please re-select.');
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
        linkedInUrl: userProfile?.linkedInUrl
      });

      // Celebration effect
      try {
        confetti({ particleCount: 75, spread: 60, origin: { y: 0.7 } });
      } catch {}

      toast.success(`Application submitted successfully for ${selectedJobForApply.jobProfile}!`);
      setSelectedJobForApply(null);
    } catch (err) {
      toast.error(err.message || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="home-page-root">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <RotaryWheel size={26} />
              <span>An Initiative by Rotaract District 3011</span>
            </div>

            <h1 className="hero-title">
              Bridging Ambition <br />
              <span className="hero-title-accent">With Meaningful Careers.</span>
            </h1>

            <p className="hero-description">
              Career Bridge creates an authentic conduit between growth-oriented employers and ambitious
              aspiring professionals. Experience verified opportunities, transparent hiring, and seamless digital applications.
            </p>

            <div className="hero-buttons">
              <Link to="/jobs" className="btn btn-primary btn-lg">
                <Compass size={18} />
                <span>Explore Opportunities</span>
              </Link>

              {isEmployer ? (
                <Link to="/employer/post-job" className="btn btn-outline btn-lg">
                  <Briefcase size={18} />
                  <span>Post a Job Opening</span>
                </Link>
              ) : isJobFinder ? (
                <Link to="/job-finder/dashboard" className="btn btn-outline btn-lg">
                  <GraduationCap size={18} />
                  <span>View My Applications</span>
                </Link>
              ) : (
                <button onClick={openAuthPopup} className="btn btn-outline btn-lg">
                  <Building2 size={18} />
                  <span>Employer / Seeker Portal</span>
                </button>
              )}
            </div>

            {/* Quick Metrics Bar */}
            <div className="hero-stats-row">
              <div className="hero-stat-item">
                <span className="stat-number">District 3011</span>
                <span className="stat-label">Youth Empowerment</span>
              </div>
              <div className="stat-divider" />
              <div className="hero-stat-item">
                <span className="stat-number">100% Free</span>
                <span className="stat-label">Community Initiative</span>
              </div>
              <div className="stat-divider" />
              <div className="hero-stat-item">
                <span className="stat-number">Direct Sync</span>
                <span className="stat-label">Verified Employers</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card-stack">
              <div className="hero-decorative-card card">
                <div className="hero-card-header">
                  <RotaryWheel size={44} />
                  <div>
                    <span className="hero-card-org">Rotaract District 3011</span>
                    <h4 className="hero-card-headline">Service &bull; Leadership &bull; Growth</h4>
                  </div>
                </div>
                <p className="hero-card-quote">
                  "Start with Rotaract and good things happen." Career Bridge equips youth with pathways into corporate and creative industries.
                </p>
                <div className="hero-card-footer-pill">
                  <Sparkles size={14} />
                  <span>Opportunities for all disciplines</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Jobs Posted in Last 8 Hours (Section 29 requirement) */}
      <section className="recent-eight-hours-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <div className="section-eyebrow">
                <Clock size={16} />
                <span>Real-Time Updates</span>
              </div>
              <h2 className="section-title">Jobs Posted in Last 8 Hours</h2>
              <p className="section-subtitle">
                Fresh opportunities published recently by actively hiring employers.
              </p>
            </div>
            <Link to="/jobs" className="view-all-link">
              <span>View All Openings</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loadingJobs ? (
            <div className="home-jobs-skeleton">
              <p>Scanning latest postings...</p>
            </div>
          ) : recentEightHourJobs.length > 0 ? (
            <div className="grid grid-cols-2 gap-6 recent-jobs-grid">
              {recentEightHourJobs.map((job) => (
                <JobCard
                  key={job.jobId}
                  job={job}
                  onApply={handleApplyClick}
                  isEmployer={isEmployer}
                />
              ))}
            </div>
          ) : (
            <div className="empty-eight-hour-banner card">
              <Clock size={32} className="empty-clock-icon" />
              <div>
                <h4>No New Openings in the Last 8 Hours</h4>
                <p>
                  Check out our active job catalog or browse upcoming deadlines across all industries.
                </p>
              </div>
              <Link to="/jobs" className="btn btn-outline btn-sm">
                Browse Full Catalog
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* About Section with Staggered Vertical Curtain Animation (Section 42) */}
      <section className="about-curtain-section">
        <div className="container">
          <div className="curtain-container card">
            {/* Curtain vertical bars overlay */}
            <div className="curtain-overlay-grid" aria-hidden="true">
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
              <div className={`curtain-bar ${curtainActive ? 'active' : ''}`} />
            </div>

            <div className="curtain-content-wrapper">
              <div className="curtain-text-col">
                <div className="section-eyebrow">
                  <RotaryWheel size={20} />
                  <span>District Initiative</span>
                </div>
                <h2 className="section-title">About Career Bridge</h2>
                <blockquote className="official-about-quote">
                  "Career Bridge is an initiative by <strong>Rotaract District 3011</strong> created to build a meaningful
                  bridge between employers and individuals seeking opportunities to learn, grow and develop their careers.
                  The platform brings employers and aspiring professionals together through accessible opportunities,
                  structured applications and a simple digital experience."
                </blockquote>
                <div className="about-actions-group">
                  <Link to="/about" className="btn btn-primary">
                    <span>Learn More About District 3011</span>
                    <ArrowRight size={16} />
                  </Link>
                  <button
                    onClick={triggerCurtainAnimation}
                    className="btn btn-outline btn-sm"
                    title="Replay reveal animation"
                  >
                    <span>Replay Animation</span>
                  </button>
                </div>
              </div>

              <div className="curtain-features-col">
                <div className="about-feature-box">
                  <div className="feature-icon-badge">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h5>Verified Employers</h5>
                    <p>Every firm and posting is aligned with Rotary's Four-Way Test and vetted for student safety.</p>
                  </div>
                </div>

                <div className="about-feature-box">
                  <div className="feature-icon-badge">
                    <FileCheck size={22} />
                  </div>
                  <div>
                    <h5>Multi-Resume Management</h5>
                    <p>Job Seekers can store up to 4 tailored resumes to target distinct corporate roles.</p>
                  </div>
                </div>

                <div className="about-feature-box">
                  <div className="feature-icon-badge">
                    <GraduationCap size={22} />
                  </div>
                  <div>
                    <h5>Fair Opportunity</h5>
                    <p>Equal access for interns, fresh graduates, and transitioning youth seeking authentic experience.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Preview */}
      <section className="featured-jobs-section">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Active Opportunities</h2>
              <p className="section-subtitle">
                Explore internships, apprenticeships, and entry-level positions.
              </p>
            </div>
            <Link to="/jobs" className="view-all-link">
              <span>View All Jobs</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-6 featured-jobs-grid">
            {featuredJobs.map((job) => (
              <JobCard
                key={job.jobId}
                job={job}
                onApply={handleApplyClick}
                isEmployer={isEmployer}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Rotaract District 3011 Callout Banner */}
      <section className="district-callout-section">
        <div className="container">
          <div className="district-callout-card">
            <RotaryWheel size={56} className="district-callout-wheel" />
            <div className="district-callout-text">
              <h3>Start with Rotaract &amp; Good Things Happen</h3>
              <p>
                Rotaract District 3011 brings together hundreds of young leaders across Delhi, NCR, and surrounding regions.
                Join the global movement of service, fellowship, and vocational leadership.
              </p>
            </div>
            <a
              href={ROTARACT_DISTRICT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-accent btn-lg"
            >
              <span>Visit rotaract3011.org</span>
              <ArrowRight size={18} />
            </a>
          </div>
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
            <p><strong>Mobile:</strong> {userProfile?.mobile || 'Not set (update in Profile)'}</p>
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
                      name="resumeSelection"
                      value={resume.id}
                      checked={selectedResumeId === resume.id}
                      onChange={() => setSelectedResumeId(resume.id)}
                    />
                    <div className="resume-select-meta">
                      <span className="resume-name">{resume.fileName}</span>
                      <span className="resume-date">Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <div className="no-resume-alert">
                <p>You have not uploaded any resumes yet.</p>
                <Link to="/job-finder/resumes" className="btn btn-outline btn-sm">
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

export default Home;
