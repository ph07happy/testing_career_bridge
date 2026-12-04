import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  applyActionCode,
  verifyPasswordResetCode,
  confirmPasswordReset,
  onAuthStateChanged,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './config';

// Local storage key for development/demo fallback mode (disabled in production)
const MOCK_AUTH_STORAGE_KEY = 'career_bridge_mock_user';

export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours
export const SESSION_EXPIRY_KEY = 'cb_session_expires_at';

const getActionCodeSettings = () => {
  if (typeof window === 'undefined') return undefined;
  return {
    url: `${window.location.origin}/auth/action`,
    handleCodeInApp: false
  };
};

const ensureAuthReadyInProd = () => {
  if (import.meta.env.PROD && (!isFirebaseConfigured || !auth)) {
    throw new Error('Authentication service is unavailable. Please try again later.');
  }
};

export const startSessionTimer = () => {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  try {
    localStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAt));
  } catch {}
  return expiresAt;
};

export const getSessionExpiry = () => {
  try {
    const raw = localStorage.getItem(SESSION_EXPIRY_KEY);
    const parsed = raw ? parseInt(raw, 10) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const clearSessionExpiry = () => {
  try {
    localStorage.removeItem(SESSION_EXPIRY_KEY);
  } catch {}
};

export const signUpWithEmail = async (email, password) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    startSessionTimer();
    try {
      await sendEmailVerification(userCredential.user, getActionCodeSettings());
    } catch (e) {
      console.warn('Verification email sending error (Firebase Spark quota or unverified domain):', e);
    }
    return userCredential.user;
  }

  const mockUser = {
    uid: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    email,
    emailVerified: false,
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(mockUser));
  startSessionTimer();
  return mockUser;
};

export const signInWithEmail = async (email, password) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    startSessionTimer();
    return userCredential.user;
  }

  const stored = localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    if (parsed.email.toLowerCase() === email.toLowerCase()) {
      startSessionTimer();
      return parsed;
    }
  }

  const mockUser = {
    uid: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email,
    emailVerified: true
  };
  localStorage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(mockUser));
  startSessionTimer();
  return mockUser;
};

export const logOutUser = async () => {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  localStorage.removeItem(MOCK_AUTH_STORAGE_KEY);
  clearSessionExpiry();
};

export const reauthenticateCurrentUser = async (password) => {
  ensureAuthReadyInProd();
  if (isFirebaseConfigured && auth?.currentUser) {
    if (!password) {
      throw new Error('Please enter your current password to confirm account deletion.');
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, password);
    await reauthenticateWithCredential(auth.currentUser, credential);
    return true;
  }
  return true;
};

export const deleteCurrentAuthUser = async () => {
  ensureAuthReadyInProd();
  if (isFirebaseConfigured && auth?.currentUser) {
    await deleteUser(auth.currentUser);
  }
  localStorage.removeItem(MOCK_AUTH_STORAGE_KEY);
  clearSessionExpiry();
  return true;
};

export const sendPasswordReset = async (email) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email, getActionCodeSettings());
    return true;
  }
  return true;
};

export const resendVerification = async () => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth?.currentUser) {
    await sendEmailVerification(auth.currentUser, getActionCodeSettings());
    return true;
  }
  return false;
};

export const verifyEmailWithCode = async (oobCode) => {
  ensureAuthReadyInProd();
  if (!isFirebaseConfigured || !auth) throw new Error('Firebase Auth is not initialized.');
  await applyActionCode(auth, oobCode);
  if (auth.currentUser) {
    await auth.currentUser.reload();
  }
  return true;
};

export const checkPasswordResetCode = async (oobCode) => {
  ensureAuthReadyInProd();
  if (!isFirebaseConfigured || !auth) throw new Error('Firebase Auth is not initialized.');
  return verifyPasswordResetCode(auth, oobCode);
};

export const completePasswordReset = async (oobCode, newPassword) => {
  ensureAuthReadyInProd();
  if (!isFirebaseConfigured || !auth) throw new Error('Firebase Auth is not initialized.');
  await confirmPasswordReset(auth, oobCode, newPassword);
  return true;
};

export const subscribeToAuth = (callback) => {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, callback);
  }

  if (import.meta.env.PROD) {
    callback(null);
    return () => {};
  }

  const stored = localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
  if (stored) {
    try {
      callback(JSON.parse(stored));
    } catch {
      callback(null);
    }
  } else {
    callback(null);
  }

  const handleStorageChange = () => {
    const user = localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
    callback(user ? JSON.parse(user) : null);
  };
  window.addEventListener('storage', handleStorageChange);
  return () => window.removeEventListener('storage', handleStorageChange);
};
