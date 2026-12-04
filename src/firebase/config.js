import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

let firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// When built in CI (e.g. GitHub Actions) without build-time VITE_FIREBASE_* secrets,
// Firebase Hosting automatically serves the project's config at /__/firebase/init.json.
if (!firebaseConfig.apiKey && typeof window !== 'undefined') {
  try {
    const res = await fetch('/__/firebase/init.json');
    if (res.ok) {
      const autoConfig = await res.json();
      if (autoConfig?.apiKey && autoConfig?.projectId) {
        firebaseConfig = { ...firebaseConfig, ...autoConfig };
      }
    }
  } catch {
    // Graceful fallback if neither .env nor Firebase Hosting runtime config is available
  }
}

// Check if valid Firebase credentials are provided (non-empty & not mock)
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('MockDemoKey') &&
  firebaseConfig.apiKey.startsWith('AIza')
);

// Initialize Firebase App instance safely
let app;
let auth;
let db;
let storage;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
} catch (error) {
  console.warn('Firebase initialization notice: Running in development mode with fallback.', error);
}

export { app, auth, db, storage };
