import { getFirestoreDoc, updateFirestoreDoc } from '../firebase/firestore';
import { uploadResumeFile, deleteResumeFile } from '../firebase/storage';
import { RESUME_CONFIG } from '../utils/constants';
import { sanitizeInput, sanitizeObject } from '../utils/security';
import { validatePhone, validateUrl, validateYear } from '../utils/validators';

export const profileService = {
  /**
   * Fetches Employer Profile
   */
  async getEmployerProfile(uid) {
    return getFirestoreDoc('employers', uid);
  },

  /**
   * Updates Employer Profile
   */
  async updateEmployerProfile(uid, profileData) {
    const { name, firmName, mobile, linkedIn } = profileData;

    if (!name?.trim()) throw new Error('Name is required');
    if (!firmName?.trim()) throw new Error('Firm Name is required');

    const phoneErr = validatePhone(mobile);
    if (phoneErr) throw new Error(phoneErr);

    const urlErr = validateUrl(linkedIn, 'LinkedIn URL', true);
    if (urlErr) throw new Error(urlErr);

    const cleanData = sanitizeObject({
      name: name.trim(),
      firmName: firmName.trim(),
      mobile: mobile.trim(),
      linkedIn: linkedIn.trim()
    });

    await updateFirestoreDoc('employers', uid, cleanData);
    await updateFirestoreDoc('users', uid, { displayName: cleanData.name });
    return cleanData;
  },

  /**
   * Fetches Job Finder Profile
   */
  async getJobFinderProfile(uid) {
    return getFirestoreDoc('jobFinders', uid);
  },

  /**
   * Updates Job Finder Profile details
   */
  async updateJobFinderProfile(uid, profileData) {
    const {
      name,
      mobile,
      skills,
      portfolioUrl,
      linkedInUrl,
      secondaryPassingYear,
      seniorSecondaryPassingYear,
      graduationPassingYear,
      graduationCourse
    } = profileData;

    if (!name?.trim()) throw new Error('Name is required');

    const phoneErr = validatePhone(mobile);
    if (phoneErr) throw new Error(phoneErr);

    if (portfolioUrl && portfolioUrl.trim()) {
      const portErr = validateUrl(portfolioUrl, 'Portfolio URL', false);
      if (portErr) throw new Error(portErr);
    }

    if (linkedInUrl && linkedInUrl.trim()) {
      const linkErr = validateUrl(linkedInUrl, 'LinkedIn URL', false);
      if (linkErr) throw new Error(linkErr);
    }

    if (secondaryPassingYear) {
      const secErr = validateYear(secondaryPassingYear, 'Secondary School Passing Year');
      if (secErr) throw new Error(secErr);
    }

    if (seniorSecondaryPassingYear) {
      const srErr = validateYear(seniorSecondaryPassingYear, 'Senior Secondary Passing Year');
      if (srErr) throw new Error(srErr);
    }

    if (graduationPassingYear) {
      const gradErr = validateYear(graduationPassingYear, 'Graduation Passing Year');
      if (gradErr) throw new Error(gradErr);
    }

    const processedSkills = Array.isArray(skills)
      ? skills.map((s) => sanitizeInput(s.trim())).filter(Boolean)
      : (skills || '')
          .split(',')
          .map((s) => sanitizeInput(s.trim()))
          .filter(Boolean);

    const cleanData = sanitizeObject({
      name: name.trim(),
      mobile: mobile.trim(),
      skills: processedSkills,
      portfolioUrl: (portfolioUrl || '').trim(),
      linkedInUrl: (linkedInUrl || '').trim(),
      secondaryPassingYear: (secondaryPassingYear || '').toString().trim(),
      seniorSecondaryPassingYear: (seniorSecondaryPassingYear || '').toString().trim(),
      graduationPassingYear: (graduationPassingYear || '').toString().trim(),
      graduationCourse: (graduationCourse || '').trim()
    });

    await updateFirestoreDoc('jobFinders', uid, cleanData);
    await updateFirestoreDoc('users', uid, { displayName: cleanData.name });
    return cleanData;
  },

  /**
   * Adds a resume to the candidate profile (Max 4 resumes)
   */
  async uploadCandidateResume(candidateUid, file, currentResumes = []) {
    if (currentResumes.length >= RESUME_CONFIG.MAX_COUNT) {
      throw new Error(`You can upload a maximum of ${RESUME_CONFIG.MAX_COUNT} resumes. Please delete one first.`);
    }

    // Upload to Firebase Storage
    const uploaded = await uploadResumeFile(candidateUid, file);

    const updatedResumes = [
      ...currentResumes,
      {
        id: `res_${Date.now()}`,
        fileName: uploaded.fileName,
        storagePath: uploaded.storagePath,
        downloadUrl: uploaded.downloadUrl,
        fileSize: uploaded.fileSize,
        uploadedAt: uploaded.uploadedAt
      }
    ];

    await updateFirestoreDoc('jobFinders', candidateUid, { resumes: updatedResumes });
    return updatedResumes;
  },

  /**
   * Deletes a resume from storage and updates candidate profile
   */
  async deleteCandidateResume(candidateUid, resumeId, currentResumes = []) {
    const target = currentResumes.find((r) => r.id === resumeId);
    if (!target) return currentResumes;

    if (target.storagePath) {
      await deleteResumeFile(target.storagePath);
    }

    const updatedResumes = currentResumes.filter((r) => r.id !== resumeId);
    await updateFirestoreDoc('jobFinders', candidateUid, { resumes: updatedResumes });
    return updatedResumes;
  }
};
