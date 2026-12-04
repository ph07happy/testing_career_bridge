import {
  setFirestoreDoc,
  getFirestoreDoc,
  queryFirestoreDocs,
  updateFirestoreDoc
} from '../firebase/firestore';
import { generateSecureId, sanitizeObject } from '../utils/security';
import { APPLICATION_STATUS, JOB_STATUS } from '../utils/constants';
import { isDeadlineExpired } from '../utils/formatters';
import { spreadsheetService } from './spreadsheetService';
import { emailService } from './emailService';

export const applicationService = {
  /**
   * Submits a new job application with duplicate prevention and validation
   */
  async submitApplication(candidateUser, candidateProfile, job, applicationData) {
    if (!candidateUser || !candidateUser.uid) {
      throw new Error('You must be logged in as an Applicant to apply.');
    }

    if (!job || !job.jobId) {
      throw new Error('Target job profile could not be found.');
    }

    // 1. Verify Job is active and not expired
    if (job.status !== JOB_STATUS.ACTIVE) {
      throw new Error('This job is no longer accepting applications.');
    }

    if (isDeadlineExpired(job.deadline)) {
      throw new Error('The application deadline for this job has expired.');
    }

    // 2. Prevent Duplicate Application (Query existing applications for this job & candidate)
    const existing = await queryFirestoreDocs('applications', [
      ['jobId', '==', job.jobId],
      ['candidateUid', '==', candidateUser.uid]
    ]);

    if (existing && existing.length > 0) {
      const activeApp = existing.find((a) => a.status !== APPLICATION_STATUS.WITHDRAWN);
      if (activeApp) {
        throw new Error('You have already submitted an application for this job.');
      }
    }

    // 3. Verify Resume selected
    const selectedResume = applicationData.selectedResume;
    if (!selectedResume || !selectedResume.downloadUrl) {
      throw new Error('Please select or upload a resume to accompany your application.');
    }

    // 4. Generate unique Application ID
    const applicationId = generateSecureId('APP');

    // 5. Build payload
    const newApp = sanitizeObject({
      applicationId,
      jobId: job.jobId,
      employerUid: job.employerUid,
      candidateUid: candidateUser.uid,
      jobProfile: job.jobProfile,
      companyName: job.firmName,
      candidateName: applicationData.name || candidateProfile?.name || 'Applicant',
      email: applicationData.email || candidateUser.email,
      mobile: applicationData.mobile || candidateProfile?.mobile || '',
      skills: applicationData.skills || candidateProfile?.skills || [],
      portfolioUrl: applicationData.portfolioUrl || candidateProfile?.portfolioUrl || '',
      linkedInUrl: applicationData.linkedInUrl || candidateProfile?.linkedInUrl || '',
      githubUrl: applicationData.githubUrl || candidateProfile?.githubUrl || '',
      resumeUrl: selectedResume.downloadUrl,
      resumeName: selectedResume.fileName || 'Resume.pdf',
      status: APPLICATION_STATUS.APPLIED,
      createdAt: new Date().toISOString()
    });

    // 6. Save in Firestore
    await setFirestoreDoc('applications', applicationId, newApp);

    // 7. Increment job applicationsCount
    await updateFirestoreDoc('jobs', job.jobId, {
      applicationsCount: (job.applicationsCount || 0) + 1
    });

    // 8. Increment candidate total applications
    if (candidateProfile) {
      await updateFirestoreDoc('applicants', candidateUser.uid, {
        totalApplications: (candidateProfile.totalApplications || 0) + 1
      });
    }

    // 9. Sync to Applicant Google Sheet in background
    spreadsheetService.syncApplication(newApp).catch((err) => {
      console.warn('Google Sheets application sync notice:', err);
    });

    // 10. Send confirmation email to applicant in background
    emailService
      .sendApplicationConfirmation({
        candidateName: newApp.candidateName,
        candidateEmail: newApp.email,
        jobProfile: newApp.jobProfile,
        companyName: newApp.companyName,
        applicationId: newApp.applicationId
      })
      .catch((err) => {
        console.warn('Candidate confirmation email notice:', err);
      });

    return newApp;
  },

  /**
   * Fetches applications for a specific job (Employer only)
   */
  async getJobApplications(jobId) {
    if (!jobId) return [];
    return queryFirestoreDocs('applications', [['jobId', '==', jobId]], 'createdAt', 'desc');
  },

  /**
   * Fetches all applications for an employer's jobs
   */
  async getEmployerApplications(employerUid) {
    if (!employerUid) return [];
    return queryFirestoreDocs('applications', [['employerUid', '==', employerUid]], 'createdAt', 'desc');
  },

  /**
   * Fetches applications submitted by a specific candidate
   */
  async getCandidateApplications(candidateUid) {
    if (!candidateUid) return [];
    return queryFirestoreDocs('applications', [['candidateUid', '==', candidateUid]], 'createdAt', 'desc');
  },

  /**
   * Updates status of an application (Employer action)
   */
  async updateApplicationStatus(applicationId, newStatus) {
    if (!Object.values(APPLICATION_STATUS).includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }
    await updateFirestoreDoc('applications', applicationId, {
      status: newStatus,
      statusUpdatedAt: new Date().toISOString()
    });
    return true;
  },

  /**
   * Candidate withdraws their application
   */
  async withdrawApplication(applicationId) {
    await updateFirestoreDoc('applications', applicationId, {
      status: APPLICATION_STATUS.WITHDRAWN,
      withdrawnAt: new Date().toISOString()
    });
    return true;
  },

  /**
   * Exports candidate applications to CSV format (Safe fields only, no secrets/tokens)
   */
  exportApplicationsToCsv(applications, jobTitle = 'applications') {
    if (!applications || applications.length === 0) {
      throw new Error('No applications available to export');
    }

    const headers = [
      'Application ID',
      'Job ID',
      'Job Profile',
      'Candidate Name',
      'Email',
      'Mobile',
      'Skills',
      'Portfolio URL',
      'LinkedIn URL',
      'GitHub URL',
      'Resume URL',
      'Status',
      'Applied Date'
    ];

    const rows = applications.map((app) => [
      `"${app.applicationId || ''}"`,
      `"${app.jobId || ''}"`,
      `"${(app.jobProfile || '').replace(/"/g, '""')}"`,
      `"${(app.candidateName || '').replace(/"/g, '""')}"`,
      `"${app.email || ''}"`,
      `"${app.mobile || ''}"`,
      `"${(Array.isArray(app.skills) ? app.skills.join(', ') : app.skills || '').replace(/"/g, '""')}"`,
      `"${app.portfolioUrl || ''}"`,
      `"${app.linkedInUrl || ''}"`,
      `"${app.githubUrl || ''}"`,
      `"${app.resumeUrl || ''}"`,
      `"${app.status || ''}"`,
      `"${app.createdAt || ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${jobTitle.toLowerCase().replace(/[^a-z0-9]/g, '_')}_applicants.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  }
};
