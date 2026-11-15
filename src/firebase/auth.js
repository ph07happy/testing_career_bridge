import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './config';

// Local storage key for development/demo fallback mode
const MOCK_AUTH_STORAGE_KEY = 'career_bridge_mock_user';

export const signUpWithEmail = async (email, password) => {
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

  // Safe development fallback if Firebase project is not linked yet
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

  // Create or return demo authenticated session for the email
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
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email);
    return true;
  }
  return true; // Gracefully simulates password reset dispatch
};

export const subscribeToAuth = (callback) => {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, callback);
  }

  // Listen to mock storage in dev mode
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
