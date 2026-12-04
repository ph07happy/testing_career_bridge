import {
  setFirestoreDoc,
  getFirestoreDoc,
  queryFirestoreDocs,
  updateFirestoreDoc,
  deleteFirestoreDoc
} from '../firebase/firestore';
import { generateSecureId, sanitizeInput, sanitizeObject } from '../utils/security';
import { validateUrl } from '../utils/validators';
import { JOB_STATUS } from '../utils/constants';
import { isDeadlineExpired, isPostedWithinHours } from '../utils/formatters';
import { spreadsheetService } from './spreadsheetService';
import { emailService } from './emailService';

export const jobService = {
  /**
   * Posts a new job by an employer
   */
  async createJob(employerUser, employerProfile, jobData) {
    const {
      jobProfile,
      jobDescription,
      stipend,
      deadline,
      firmName,
      skills,
      openings,
      website
    } = jobData;

    // 1. Validation
    if (!jobProfile?.trim()) throw new Error('Job Profile / Title is required');
    if (!jobDescription?.trim()) throw new Error('Job Description is required');
    if (!stipend?.trim()) throw new Error('Stipend / CTC is required');
    if (!deadline) throw new Error('Application deadline is required');
    if (new Date(deadline) < new Date().setHours(0, 0, 0, 0)) {
      throw new Error('Deadline cannot be in the past');
    }
    if (!firmName?.trim()) throw new Error('Firm / Company Name is required');
    if (!skills || (Array.isArray(skills) && skills.length === 0)) {
      throw new Error('Prerequisite skills are required');
    }
    const numOpenings = parseInt(openings, 10);
    if (isNaN(numOpenings) || numOpenings <= 0) {
      throw new Error('Number of openings must be at least 1');
    }

    if (website && website.trim()) {
      const urlErr = validateUrl(website, 'Company Website', false);
      if (urlErr) throw new Error(urlErr);
    }

    // 2. Generate unique Job ID
    const jobId = generateSecureId('JOB');

    // 3. Prepare sanitized payload
    const processedSkills = Array.isArray(skills)
      ? skills.map((s) => sanitizeInput(s.trim())).filter(Boolean)
      : skills.split(',').map((s) => sanitizeInput(s.trim())).filter(Boolean);

    const newJob = sanitizeObject({
      jobId,
      employerUid: employerUser.uid,
      employerName: employerProfile?.name || employerUser.displayName || 'Employer',
      employerEmail: employerUser.email,
      firmName: firmName.trim(),
      jobProfile: jobProfile.trim(),
      jobDescription: jobDescription.trim(),
      stipend: stipend.trim(),
      deadline,
      skills: processedSkills,
      openings: numOpenings,
      website: (website || '').trim(),
      status: JOB_STATUS.ACTIVE,
      applicationsCount: 0,
      createdAt: new Date().toISOString()
    });

    // 4. Save to Firestore
    await setFirestoreDoc('jobs', jobId, newJob);

    // 5. Update employer stats in 'employers'
    if (employerProfile) {
      await updateFirestoreDoc('employers', employerUser.uid, {
        totalJobsPosted: (employerProfile.totalJobsPosted || 0) + 1,
        activeJobs: (employerProfile.activeJobs || 0) + 1
      });
    }

    // 6. Background sync to Google Sheet (Employer Sheet)
    spreadsheetService.syncJobPosting(newJob).catch((err) => {
      console.warn('Sheets sync background failure:', err);
    });

    // 7. Background confirmation email to employer
    emailService
      .sendJobPostingConfirmation({
        employerName: employerProfile?.name || employerUser.displayName || 'Employer',
        employerEmail: employerUser.email,
        firmName: newJob.firmName,
        jobProfile: newJob.jobProfile,
        jobId: newJob.jobId,
        deadline: newJob.deadline,
        openings: newJob.openings,
        stipend: newJob.stipend
      })
      .catch((err) => {
        console.warn('Confirmation email background failure:', err);
      });

    return newJob;
  },

  /**
   * Fetches active jobs for candidates / public browsing
   */
  async getActiveJobs() {
    const jobs = await queryFirestoreDocs('jobs', [['status', '==', JOB_STATUS.ACTIVE]], 'createdAt', 'desc');

    // Filter and update expired jobs client-side if deadline passed
    return jobs.map((job) => {
      if (isDeadlineExpired(job.deadline)) {
        return { ...job, status: JOB_STATUS.EXPIRED };
      }
      return job;
    });
  },

  /**
   * Fetches all jobs posted within the last 8 hours (Section 29 requirement)
   */
  async getRecentEightHourJobs() {
    const activeJobs = await this.getActiveJobs();
    return activeJobs.filter((job) => isPostedWithinHours(job.createdAt, 8));
  },

  /**
   * Aggregates prerequisite skills requested across employer job postings,
   * ranked by demand so applicants see relevant skill suggestions.
   */
  async getSuggestedSkills() {
    const activeJobs = await this.getActiveJobs();
    const skillMap = new Map();

    activeJobs.forEach((job) => {
      const jobSkills = Array.isArray(job.skills)
        ? job.skills
        : typeof job.skills === 'string'
        ? job.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      jobSkills.forEach((rawSkill) => {
        const clean = String(rawSkill || '').trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        const existing = skillMap.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          skillMap.set(key, { name: clean, count: 1, fromEmployers: true });
        }
      });
    });

    return Array.from(skillMap.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  },

  /**
   * Fetches jobs created by a specific employer
   */
  async getEmployerJobs(employerUid) {
    if (!employerUid) return [];
    return queryFirestoreDocs('jobs', [['employerUid', '==', employerUid]], 'createdAt', 'desc');
  },

  /**
   * Fetches a single job by Job ID
   */
  async getJobById(jobId) {
    if (!jobId) return null;
    const job = await getFirestoreDoc('jobs', jobId);
    if (job && job.status === JOB_STATUS.ACTIVE && isDeadlineExpired(job.deadline)) {
      return { ...job, status: JOB_STATUS.EXPIRED };
    }
    return job;
  },

  /**
   * Updates an existing job (Employer only)
   */
  async updateJob(jobId, updates) {
    const cleanUpdates = sanitizeObject(updates);
    await updateFirestoreDoc('jobs', jobId, cleanUpdates);
    return true;
  },

  /**
   * Closes a job
   */
  async closeJob(jobId) {
    await updateFirestoreDoc('jobs', jobId, { status: JOB_STATUS.CLOSED });
    return true;
  },

  /**
   * Soft-closes or deletes a job safely
   */
  async deleteOrArchiveJob(jobId, hasApplications = false) {
    if (hasApplications) {
      // Soft-close to protect candidate application integrity
      await updateFirestoreDoc('jobs', jobId, {
        status: JOB_STATUS.CLOSED,
        archived: true
      });
      return { archived: true };
    }
    await deleteFirestoreDoc('jobs', jobId);
    return { deleted: true };
  }
};
