import {
  signUpWithEmail,
  signInWithEmail,
  logOutUser,
  sendPasswordReset
} from '../firebase/auth';
import { setFirestoreDoc, getFirestoreDoc } from '../firebase/firestore';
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
      totalJobsPosted: 0,
      activeJobs: 0,
      createdAt: new Date().toISOString()
    };
    await setFirestoreDoc('employers', user.uid, employerProfile);

    return { user, profile: employerProfile, role: USER_ROLES.EMPLOYER };
  },

  /**
   * Registers a new Job Finder
   */
  async registerJobFinder({ name, mobile, email, password, confirmPassword }) {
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
      role: USER_ROLES.JOB_FINDER,
      displayName: sanitizeInput(name),
      createdAt: new Date().toISOString()
    });

    // 4. Applicant profile in 'jobFinders'
    const applicantProfile = {
      uid: user.uid,
      name: sanitizeInput(name),
      mobile: sanitizeInput(mobile),
      email: email.trim().toLowerCase(),
      skills: [],
      portfolioUrl: '',
      linkedInUrl: '',
      resumes: [], // Up to 4 resumes
      secondaryPassingYear: '',
      seniorSecondaryPassingYear: '',
      graduationPassingYear: '',
      graduationCourse: '',
      totalApplications: 0,
      createdAt: new Date().toISOString()
    };
    await setFirestoreDoc('jobFinders', user.uid, applicantProfile);

    return { user, profile: applicantProfile, role: USER_ROLES.JOB_FINDER };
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
    let role = userDoc?.role;

    // Fallback if userDoc not initialized (e.g. initial demo)
    if (!role) {
      // Check employers
      const empDoc = await getFirestoreDoc('employers', user.uid);
      if (empDoc) {
        role = USER_ROLES.EMPLOYER;
      } else {
        role = USER_ROLES.JOB_FINDER;
      }
      await setFirestoreDoc('users', user.uid, {
        uid: user.uid,
        email: user.email,
        role,
        displayName: user.displayName || user.email.split('@')[0]
      });
    }

    // Fetch full role-specific profile
    let profile = null;
    if (role === USER_ROLES.EMPLOYER) {
      profile = await getFirestoreDoc('employers', user.uid);
    } else {
      profile = await getFirestoreDoc('jobFinders', user.uid);
    }

    return { user, role, profile };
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
  }
};
