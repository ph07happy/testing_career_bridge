import {
  signUpWithEmail,
  signInWithEmail,
  logOutUser,
  sendPasswordReset,
  reauthenticateCurrentUser,
  deleteCurrentAuthUser
} from '../firebase/auth';
import {
  setFirestoreDoc,
  getFirestoreDoc,
  queryFirestoreDocs,
  deleteFirestoreDoc
} from '../firebase/firestore';
import { deleteUserStorage } from '../firebase/storage';
import { USER_ROLES } from '../utils/constants';
import { validatePassword, validateEmail, validatePhone, validateUrl } from '../utils/validators';
import { sanitizeInput } from '../utils/security';

export const authService = {
  /**
   * Registers a new Employer
   */
  async registerEmployer({ name, firmName, mobile, email, linkedIn, password, confirmPassword }) {
    // 1. Validation
    if (!name?.trim()) throw new Error('Full Name is required');
    if (!firmName?.trim()) throw new Error('Firm / Company Name is required');

    const emailErr = validateEmail(email);
    if (emailErr) throw new Error(emailErr);

    const phoneErr = validatePhone(mobile);
    if (phoneErr) throw new Error(phoneErr);

    const urlErr = validateUrl(linkedIn, 'LinkedIn Profile URL', true);
    if (urlErr) throw new Error(urlErr);

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.isValid) {
      throw new Error(`Password requirement: ${pwdCheck.errors.join(', ')}`);
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // 2. Auth creation
    const user = await signUpWithEmail(email.trim().toLowerCase(), password);

    // 3. User Role mapping in 'users' collection
    await setFirestoreDoc('users', user.uid, {
      uid: user.uid,
      email: email.trim().toLowerCase(),
      role: USER_ROLES.EMPLOYER,
      displayName: sanitizeInput(name),
      createdAt: new Date().toISOString()
    });

    // 4. Employer Profile in 'employers' collection
    const employerProfile = {
      uid: user.uid,
      name: sanitizeInput(name),
      firmName: sanitizeInput(firmName),
      mobile: sanitizeInput(mobile),
      email: email.trim().toLowerCase(),
      linkedIn: linkedIn.trim(),
      githubUrl: '',
      profilePicUrl: '',
      profilePicFileId: '',
      profilePicStoragePath: '',
      driveFolderId: '',
      totalJobsPosted: 0,
      activeJobs: 0,
      createdAt: new Date().toISOString()
    };
    await setFirestoreDoc('employers', user.uid, employerProfile);

    return { user, profile: employerProfile, role: USER_ROLES.EMPLOYER };
  },

  /**
   * Registers a new Applicant
   */
  async registerApplicant({ name, mobile, email, password, confirmPassword }) {
    // 1. Validation
    if (!name?.trim()) throw new Error('Full Name is required');

    const emailErr = validateEmail(email);
    if (emailErr) throw new Error(emailErr);

    const phoneErr = validatePhone(mobile);
    if (phoneErr) throw new Error(phoneErr);

    const pwdCheck = validatePassword(password);
    if (!pwdCheck.isValid) {
      throw new Error(`Password requirement: ${pwdCheck.errors.join(', ')}`);
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    // 2. Auth creation
    const user = await signUpWithEmail(email.trim().toLowerCase(), password);

    // 3. Role record in 'users'
    await setFirestoreDoc('users', user.uid, {
      uid: user.uid,
      email: email.trim().toLowerCase(),
      role: USER_ROLES.APPLICANT,
      displayName: sanitizeInput(name),
      createdAt: new Date().toISOString()
    });

    // 4. Applicant profile in 'applicants'
    const applicantProfile = {
      uid: user.uid,
      name: sanitizeInput(name),
      mobile: sanitizeInput(mobile),
      email: email.trim().toLowerCase(),
      skills: [],
      portfolioUrl: '',
      linkedInUrl: '',
      githubUrl: '',
      profilePicUrl: '',
      profilePicFileId: '',
      profilePicStoragePath: '',
      driveFolderId: '',
      resumes: [], // Up to 4 resumes
      secondaryPassingYear: '',
      seniorSecondaryPassingYear: '',
      graduationPassingYear: '',
      graduationCourse: '',
      totalApplications: 0,
      createdAt: new Date().toISOString()
    };
    await setFirestoreDoc('applicants', user.uid, applicantProfile);

    return { user, profile: applicantProfile, role: USER_ROLES.APPLICANT };
  },

  /**
   * Log in user and fetch verified role
   */
  async login(email, password) {
    const emailErr = validateEmail(email);
    if (emailErr) throw new Error(emailErr);
    if (!password) throw new Error('Password is required');

    const user = await signInWithEmail(email.trim().toLowerCase(), password);

    // Fetch user role from 'users' collection
    let userDoc = await getFirestoreDoc('users', user.uid);
    let role = userDoc?.role === 'jobFinder' ? USER_ROLES.APPLICANT : userDoc?.role;

    // Migrate legacy role if needed
    if (userDoc?.role === 'jobFinder') {
      try {
        await setFirestoreDoc('users', user.uid, { role: USER_ROLES.APPLICANT });
      } catch {}
    }

    // Fallback if userDoc not initialized (e.g. account existed before Firestore setup)
    if (!role) {
      const empDoc = await getFirestoreDoc('employers', user.uid);
      if (empDoc) {
        role = USER_ROLES.EMPLOYER;
      } else {
        role = USER_ROLES.APPLICANT;
      }
      await setFirestoreDoc('users', user.uid, {
        uid: user.uid,
        email: user.email,
        role,
        displayName: user.displayName || user.email.split('@')[0],
        createdAt: new Date().toISOString()
      });
    }

    // Fetch full role-specific profile
    let profile = null;
    if (role === USER_ROLES.EMPLOYER) {
      profile = await getFirestoreDoc('employers', user.uid);
    } else {
      profile = await getFirestoreDoc('applicants', user.uid);
      if (!profile) {
        profile = {
          uid: user.uid,
          name: user.displayName || user.email.split('@')[0],
          mobile: '',
          email: user.email,
          skills: [],
          portfolioUrl: '',
          linkedInUrl: '',
          resumes: [],
          secondaryPassingYear: '',
          seniorSecondaryPassingYear: '',
          graduationPassingYear: '',
          graduationCourse: '',
          totalApplications: 0,
          createdAt: new Date().toISOString()
        };
        await setFirestoreDoc('applicants', user.uid, profile);
      }
    }

    return { user, role, profile };
  },

  /**
   * Completes missing Firestore role/profile setup for an already-authenticated user
   */
  async completeAccountSetup(user, chosenRole = USER_ROLES.APPLICANT) {
    if (!user?.uid) throw new Error('You must be signed in first.');
    const safeRole = chosenRole === USER_ROLES.EMPLOYER ? USER_ROLES.EMPLOYER : USER_ROLES.APPLICANT;
    const displayName = sanitizeInput(user.displayName || user.email?.split('@')[0] || 'User');

    await setFirestoreDoc('users', user.uid, {
      uid: user.uid,
      email: (user.email || '').toLowerCase(),
      role: safeRole,
      displayName,
      createdAt: new Date().toISOString()
    });

    if (safeRole === USER_ROLES.EMPLOYER) {
      let profile = await getFirestoreDoc('employers', user.uid);
      if (!profile) {
        profile = {
          uid: user.uid,
          name: displayName,
          firmName: '',
          mobile: '',
          email: (user.email || '').toLowerCase(),
          linkedIn: '',
          totalJobsPosted: 0,
          activeJobs: 0,
          createdAt: new Date().toISOString()
        };
        await setFirestoreDoc('employers', user.uid, profile);
      }
      return { role: safeRole, profile };
    }

    let profile = await getFirestoreDoc('applicants', user.uid);
    if (!profile) {
      profile = {
        uid: user.uid,
        name: displayName,
        mobile: '',
        email: (user.email || '').toLowerCase(),
        skills: [],
        portfolioUrl: '',
        linkedInUrl: '',
        resumes: [],
        secondaryPassingYear: '',
        seniorSecondaryPassingYear: '',
        graduationPassingYear: '',
        graduationCourse: '',
        totalApplications: 0,
        createdAt: new Date().toISOString()
      };
      await setFirestoreDoc('applicants', user.uid, profile);
    }
    return { role: safeRole, profile };
  },

  /**
   * Request password reset email
   */
  async resetPassword(email) {
    const emailErr = validateEmail(email);
    if (emailErr) throw new Error(emailErr);
    await sendPasswordReset(email.trim().toLowerCase());
    return true;
  },

  /**
   * Sign out current user
   */
  async logout() {
    await logOutUser();
  },

  /**
   * Permanently deletes user account, database records, and storage/Google Drive folder to free up space
   */
  async deleteAccount({ uid, role, userProfile, password }) {
    if (!uid) throw new Error('User session not found.');

    // 1. Re-authenticate first so invalid password aborts before deleting data
    await reauthenticateCurrentUser(password);

    // 2. Delete uploaded files and user folder in Google Drive / Firebase Storage
    await deleteUserStorage({ role, uid, userProfile });

    // 3. Delete dependent Firestore records BEFORE removing /users/{uid} (rules depend on role doc)
    if (role === USER_ROLES.EMPLOYER) {
      const [employerJobs, employerApps] = await Promise.all([
        queryFirestoreDocs('jobs', [['employerUid', '==', uid]]).catch(() => []),
        queryFirestoreDocs('applications', [['employerUid', '==', uid]]).catch(() => [])
      ]);

      await Promise.all(
        employerApps.map((app) =>
          deleteFirestoreDoc('applications', app.applicationId || app.id).catch(() => {})
        )
      );
      await Promise.all(
        employerJobs.map((job) =>
          deleteFirestoreDoc('jobs', job.jobId || job.id).catch(() => {})
        )
      );
      await deleteFirestoreDoc('employers', uid).catch(() => {});
    } else {
      const candidateApps = await queryFirestoreDocs('applications', [
        ['candidateUid', '==', uid]
      ]).catch(() => []);

      await Promise.all(
        candidateApps.map((app) =>
          deleteFirestoreDoc('applications', app.applicationId || app.id).catch(() => {})
        )
      );
      await deleteFirestoreDoc('applicants', uid).catch(() => {});
    }

    // 4. Delete base /users/{uid} record
    await deleteFirestoreDoc('users', uid).catch(() => {});

    // 5. Delete Firebase Auth account & clear local session
    await deleteCurrentAuthUser();
    return true;
  }
};
