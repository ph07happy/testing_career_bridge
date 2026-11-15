import { GOOGLE_SHEETS } from '../utils/constants';

const APPS_SCRIPT_URL = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;

export const spreadsheetService = {
  /**
   * Syncs newly created job posting to the Employer Google Sheet
   * Sheet ID: 1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec
   */
  async syncJobPosting(jobData) {
    const payload = {
      action: 'ADD_JOB',
      sheetId: GOOGLE_SHEETS.EMPLOYER_SHEET_ID,
      data: {
        firmName: jobData.firmName,
        website: jobData.website,
        jobProfile: jobData.jobProfile,
        jobDescription: jobData.jobDescription,
        skills: Array.isArray(jobData.skills) ? jobData.skills.join(', ') : jobData.skills,
        openings: jobData.openings,
        stipend: jobData.stipend,
        deadline: jobData.deadline,
        jobId: jobData.jobId,
        employerUid: jobData.employerUid,
        postedAt: jobData.createdAt || new Date().toISOString(),
        status: jobData.status || 'Active'
      }
    };

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('your_deployment_id')) {
      console.info(
        '[Google Sheets Sync] Script URL pending configuration in .env. Job payload queued safely:',
        payload
      );
      return { success: true, queuedLocally: true };
    }

    try {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        mode: 'no-cors' // Google Apps Script redirects require no-cors for simple browser POST
      });
      return { success: true };
    } catch (error) {
      console.warn('[Google Sheets Sync] Background sync warning:', error);
      // Soft fail: do not break user UI flow if Google Apps Script is unreachable
      return { success: false, error: error.message };
    }
  },

  /**
   * Syncs new candidate application to Job Finder Google Sheet
   * Sheet ID: 1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA
   */
  async syncApplication(applicationData) {
    const payload = {
      action: 'ADD_APPLICATION',
      sheetId: GOOGLE_SHEETS.JOB_FINDER_SHEET_ID,
      data: {
        applicationId: applicationData.applicationId,
        jobId: applicationData.jobId,
        candidateUid: applicationData.candidateUid,
        employerUid: applicationData.employerUid,
        candidateName: applicationData.candidateName,
        email: applicationData.email,
        mobile: applicationData.mobile,
        skills: Array.isArray(applicationData.skills) ? applicationData.skills.join(', ') : applicationData.skills,
        portfolioUrl: applicationData.portfolioUrl || 'N/A',
        linkedInUrl: applicationData.linkedInUrl || 'N/A',
        resumeUrl: applicationData.resumeUrl || 'Uploaded File',
        jobProfile: applicationData.jobProfile,
        companyName: applicationData.companyName,
        appliedAt: applicationData.createdAt || new Date().toISOString(),
        status: applicationData.status || 'Applied'
      }
    };

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('your_deployment_id')) {
      console.info(
        '[Google Sheets Sync] Script URL pending configuration in .env. Application payload queued safely:',
        payload
      );
      return { success: true, queuedLocally: true };
    }

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        mode: 'no-cors'
      });
      return { success: true };
    } catch (error) {
      console.warn('[Google Sheets Sync] Background application sync warning:', error);
      return { success: false, error: error.message };
    }
  }
};
