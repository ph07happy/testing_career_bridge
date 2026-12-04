import { getFirestoreDoc, updateFirestoreDoc } from '../firebase/firestore';
import {
  uploadResumeFile,
  deleteResumeFile,
  uploadProfilePicFile,
  deleteProfilePicFile
} from '../firebase/storage';
import { RESUME_CONFIG, USER_ROLES } from '../utils/constants';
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
    const { name, firmName, mobile, linkedIn, githubUrl } = profileData;

    if (!name?.trim()) throw new Error('Name is required');
    if (!firmName?.trim()) throw new Error('Firm Name is required');

    const phoneErr = validatePhone(mobile);
    if (phoneErr) throw new Error(phoneErr);

    const urlErr = validateUrl(linkedIn, 'LinkedIn URL', true);
    if (urlErr) throw new Error(urlErr);

    if (githubUrl && githubUrl.trim()) {
      const ghErr = validateUrl(githubUrl, 'GitHub Profile URL', false);
      if (ghErr) throw new Error(ghErr);
    }

    const cleanData = sanitizeObject({
      name: name.trim(),
      firmName: firmName.trim(),
      mobile: mobile.trim(),
      linkedIn: linkedIn.trim(),
      githubUrl: (githubUrl || '').trim()
    });

    await updateFirestoreDoc('employers', uid, cleanData);
    await updateFirestoreDoc('users', uid, { displayName: cleanData.name });
    return cleanData;
  },

  /**
   * Fetches Applicant Profile
   */
  async getApplicantProfile(uid) {
    return getFirestoreDoc('applicants', uid);
  },

  /**
   * Updates Applicant Profile details
   */
  async updateApplicantProfile(uid, profileData) {
    const {
      name,
      mobile,
      skills,
      portfolioUrl,
      linkedInUrl,
      githubUrl,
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

    if (githubUrl && githubUrl.trim()) {
      const ghErr = validateUrl(githubUrl, 'GitHub Profile URL', false);
      if (ghErr) throw new Error(ghErr);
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
      githubUrl: (githubUrl || '').trim(),
      secondaryPassingYear: (secondaryPassingYear || '').toString().trim(),
      seniorSecondaryPassingYear: (seniorSecondaryPassingYear || '').toString().trim(),
      graduationPassingYear: (graduationPassingYear || '').toString().trim(),
      graduationCourse: (graduationCourse || '').trim()
    });

    await updateFirestoreDoc('applicants', uid, cleanData);
    await updateFirestoreDoc('users', uid, { displayName: cleanData.name });
    return cleanData;
  },

  /**
   * Adds a resume to the candidate profile (Max 4 resumes)
   */
  async uploadCandidateResume(candidateUid, file, currentResumes = [], profileMeta = {}) {
    if (currentResumes.length >= RESUME_CONFIG.MAX_COUNT) {
      throw new Error(`You can upload a maximum of ${RESUME_CONFIG.MAX_COUNT} resumes. Please delete one first.`);
    }

    const uploaded = await uploadResumeFile(candidateUid, file, {
      userName: profileMeta.userName,
      existingFolderId: profileMeta.driveFolderId
    });

    const updatedResumes = [
      ...currentResumes,
      {
        id: `res_${Date.now()}`,
        fileName: uploaded.fileName,
        storagePath: uploaded.storagePath,
        downloadUrl: uploaded.downloadUrl,
        viewUrl: uploaded.viewUrl || uploaded.downloadUrl,
        fileId: uploaded.fileId || '',
        folderId: uploaded.folderId || '',
        provider: uploaded.provider || 'gdrive',
        fileSize: uploaded.fileSize,
        uploadedAt: uploaded.uploadedAt
      }
    ];

    const updates = { resumes: updatedResumes };
    if (uploaded.folderId) {
      updates.driveFolderId = uploaded.folderId;
    }

    await updateFirestoreDoc('applicants', candidateUid, updates);
    return updatedResumes;
  },

  /**
   * Deletes a resume from storage and updates candidate profile
   */
  async deleteCandidateResume(candidateUid, resumeId, currentResumes = []) {
    const target = currentResumes.find((r) => r.id === resumeId);
    if (!target) return currentResumes;

    if (target.storagePath || target.fileId) {
      await deleteResumeFile(target.storagePath, target.fileId);
    }

    const updatedResumes = currentResumes.filter((r) => r.id !== resumeId);
    await updateFirestoreDoc('applicants', candidateUid, { resumes: updatedResumes });
    return updatedResumes;
  },

  /**
   * Uploads or replaces a user's profile picture in temporary Drive / Firebase Storage
   */
  async uploadProfilePicture(role, uid, file, currentProfile = {}) {
    const collectionName = role === USER_ROLES.EMPLOYER ? 'employers' : 'applicants';
    const uploaded = await uploadProfilePicFile(role, uid, file, {
      userName: currentProfile?.name,
      existingFolderId: currentProfile?.driveFolderId
    });

    // Delete old profile picture file to free up space
    if (currentProfile?.profilePicStoragePath || currentProfile?.profilePicFileId) {
      await deleteProfilePicFile(
        currentProfile.profilePicStoragePath,
        currentProfile.profilePicFileId
      ).catch(() => {});
    }

    const updates = {
      profilePicUrl: uploaded.downloadUrl,
      profilePicStoragePath: uploaded.storagePath || '',
      profilePicFileId: uploaded.fileId || ''
    };
    if (uploaded.folderId) {
      updates.driveFolderId = uploaded.folderId;
    }

    await updateFirestoreDoc(collectionName, uid, updates);
    await updateFirestoreDoc('users', uid, { photoURL: uploaded.downloadUrl }).catch(() => {});
    return updates;
  },

  /**
   * Removes user's profile picture and frees storage space
   */
  async removeProfilePicture(role, uid, currentProfile = {}) {
    const collectionName = role === USER_ROLES.EMPLOYER ? 'employers' : 'applicants';

    if (currentProfile?.profilePicStoragePath || currentProfile?.profilePicFileId) {
      await deleteProfilePicFile(
        currentProfile.profilePicStoragePath,
        currentProfile.profilePicFileId
      ).catch(() => {});
    }

    const updates = {
      profilePicUrl: '',
      profilePicStoragePath: '',
      profilePicFileId: ''
    };

    await updateFirestoreDoc(collectionName, uid, updates);
    await updateFirestoreDoc('users', uid, { photoURL: '' }).catch(() => {});
    return updates;
  }
};
