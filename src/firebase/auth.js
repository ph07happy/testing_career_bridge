import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './config';

// Local storage key for development/demo fallback mode (disabled in production)
const MOCK_AUTH_STORAGE_KEY = 'career_bridge_mock_user';

const ensureAuthReadyInProd = () => {
  if (import.meta.env.PROD && (!isFirebaseConfigured || !auth)) {
    throw new Error('Authentication service is unavailable. Please try again later.');
  }
};

export const signUpWithEmail = async (email, password) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Send email verification link
    try {
      await sendEmailVerification(userCredential.user);
    } catch (e) {
      console.warn('Verification email sending error (Firebase Spark quota or unverified domain):', e);
    }
    return userCredential.user;
  }

  // Development-only fallback when Firebase project is not linked locally
  const mockUser = {
    uid: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    email,
    emailVerified: false,
    createdAt: new Date().toISOString()
  };
  localStorage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(mockUser));
  return mockUser;
};

export const signInWithEmail = async (email, password) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  }

  const stored = localStorage.getItem(MOCK_AUTH_STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    if (parsed.email.toLowerCase() === email.toLowerCase()) {
      return parsed;
    }
  }

  const mockUser = {
    uid: `usr_${Math.random().toString(36).substring(2, 9)}`,
    email,
    emailVerified: true
  };
  localStorage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(mockUser));
  return mockUser;
};

export const logOutUser = async () => {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
  localStorage.removeItem(MOCK_AUTH_STORAGE_KEY);
};

export const sendPasswordReset = async (email) => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email);
    return true;
  }
  return true;
};

export const resendVerification = async () => {
  ensureAuthReadyInProd();

  if (isFirebaseConfigured && auth?.currentUser) {
    await sendEmailVerification(auth.currentUser);
    return true;
  }
  return false;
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
