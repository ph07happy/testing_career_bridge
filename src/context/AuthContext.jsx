import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  subscribeToAuth,
  getSessionExpiry,
  startSessionTimer,
  logOutUser
} from '../firebase/auth';
import { db, isFirebaseConfigured } from '../firebase/config';
import { getFirestoreDoc, setFirestoreDoc } from '../firebase/firestore';
import { authService } from '../services/authService';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(null);
  const [sessionRemainingSeconds, setSessionRemainingSeconds] = useState(null);

  const loadRoleAndProfile = useCallback(async (user, userDocData) => {
    let rawRole = userDocData?.role || null;

    // Normalize legacy 'jobFinder' role seamlessly
    if (rawRole === 'jobFinder') {
      rawRole = USER_ROLES.APPLICANT;
      try {
        await setFirestoreDoc('users', user.uid, { role: USER_ROLES.APPLICANT });
      } catch {}
    }

    setRole(rawRole);

    if (rawRole === USER_ROLES.EMPLOYER) {
      const empProfile = await getFirestoreDoc('employers', user.uid);
      setUserProfile(empProfile);
    } else if (rawRole === USER_ROLES.APPLICANT) {
      const applicantProfile = await getFirestoreDoc('applicants', user.uid);
      setUserProfile(applicantProfile);
    } else {
      setUserProfile(null);
    }
  }, []);

  // Automatically check authentication state + real-time user doc listener (eliminates registration race condition)
  useEffect(() => {
    let unsubscribeUserDoc = null;

    const unsubscribeAuth = subscribeToAuth(async (user) => {
      if (unsubscribeUserDoc) {
        unsubscribeUserDoc();
        unsubscribeUserDoc = null;
      }

      if (user) {
        // Enforce 24-hour login session limit
        let expiresAt = getSessionExpiry();
        if (expiresAt && Date.now() >= expiresAt) {
          await logOutUser();
          setCurrentUser(null);
          setUserProfile(null);
          setRole(null);
          setSessionExpiresAt(null);
          setSessionRemainingSeconds(null);
          setLoading(false);
          return;
        }
        if (!expiresAt) {
          expiresAt = startSessionTimer();
        }
        setSessionExpiresAt(expiresAt);
        setSessionRemainingSeconds(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
        setCurrentUser(user);

        if (isFirebaseConfigured && db) {
          // Listen to /users/{uid} in real-time so registration writes settle cleanly
          const userRef = doc(db, 'users', user.uid);
          unsubscribeUserDoc = onSnapshot(
            userRef,
            async (snap) => {
              if (snap.exists()) {
                await loadRoleAndProfile(user, snap.data());
              } else {
                // Check if profile exists without /users doc
                try {
                  const empDoc = await getFirestoreDoc('employers', user.uid);
                  if (empDoc) {
                    setRole(USER_ROLES.EMPLOYER);
                    setUserProfile(empDoc);
                  } else {
                    const appDoc = await getFirestoreDoc('applicants', user.uid);
                    if (appDoc) {
                      setRole(USER_ROLES.APPLICANT);
                      setUserProfile(appDoc);
                    } else {
                      setRole(null);
                      setUserProfile(null);
                    }
                  }
                } catch {
                  setRole(null);
                  setUserProfile(null);
                }
              }
              setLoading(false);
            },
            (err) => {
              console.warn('User role listener warning:', err);
              setLoading(false);
            }
          );
        } else {
          try {
            const userDoc = await getFirestoreDoc('users', user.uid);
            await loadRoleAndProfile(user, userDoc);
          } catch (error) {
            console.warn('Error loading user profile:', error);
          }
          setLoading(false);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setRole(null);
        setSessionExpiresAt(null);
        setSessionRemainingSeconds(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUserDoc) unsubscribeUserDoc();
    };
  }, [loadRoleAndProfile]);

  const logout = useCallback(async () => {
    await authService.logout();
    setCurrentUser(null);
    setUserProfile(null);
    setRole(null);
    setSessionExpiresAt(null);
    setSessionRemainingSeconds(null);
  }, []);

  const deleteAccount = useCallback(
    async (password = '') => {
      if (!currentUser?.uid) throw new Error('Not signed in');
      await authService.deleteAccount({
        uid: currentUser.uid,
        role,
        userProfile,
        password
      });
      setCurrentUser(null);
      setUserProfile(null);
      setRole(null);
      setSessionExpiresAt(null);
      setSessionRemainingSeconds(null);
      return true;
    },
    [currentUser, role, userProfile]
  );

  // 24-hour live countdown & auto-expiry enforcement
  useEffect(() => {
    if (!currentUser || !sessionExpiresAt) {
      setSessionRemainingSeconds(null);
      return undefined;
    }

    const updateTick = () => {
      const remainingMs = sessionExpiresAt - Date.now();
      if (remainingMs <= 0) {
        setSessionRemainingSeconds(0);
        logout();
      } else {
        setSessionRemainingSeconds(Math.floor(remainingMs / 1000));
      }
    };

    updateTick();
    const intervalId = setInterval(updateTick, 1000);
    return () => clearInterval(intervalId);
  }, [currentUser, sessionExpiresAt, logout]);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    const expiresAt = getSessionExpiry() || startSessionTimer();
    setSessionExpiresAt(expiresAt);
    setSessionRemainingSeconds(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const registerEmployer = async (formData) => {
    const res = await authService.registerEmployer(formData);
    const expiresAt = getSessionExpiry() || startSessionTimer();
    setSessionExpiresAt(expiresAt);
    setSessionRemainingSeconds(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const registerApplicant = async (formData) => {
    const res = await authService.registerApplicant(formData);
    const expiresAt = getSessionExpiry() || startSessionTimer();
    setSessionExpiresAt(expiresAt);
    setSessionRemainingSeconds(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const completeAccountSetup = async (chosenRole) => {
    if (!currentUser) throw new Error('Not signed in');
    const res = await authService.completeAccountSetup(currentUser, chosenRole);
    setRole(res.role);
    setUserProfile(res.profile);
    return res;
  };

  const refreshProfile = async () => {
    if (!currentUser) return;
    if (role === USER_ROLES.EMPLOYER) {
      const profile = await getFirestoreDoc('employers', currentUser.uid);
      setUserProfile(profile);
    } else if (role === USER_ROLES.APPLICANT) {
      const profile = await getFirestoreDoc('applicants', currentUser.uid);
      setUserProfile(profile);
    }
  };

  const openAuthPopup = () => setIsAuthPopupOpen(true);
  const closeAuthPopup = () => setIsAuthPopupOpen(false);

  const value = {
    currentUser,
    userProfile,
    role,
    loading,
    isAuthenticated: Boolean(currentUser),
    isEmployer: role === USER_ROLES.EMPLOYER,
    isApplicant: role === USER_ROLES.APPLICANT,
    sessionRemainingSeconds,
    isAuthPopupOpen,
    openAuthPopup,
    closeAuthPopup,
    login,
    registerEmployer,
    registerApplicant,
    completeAccountSetup,
    logout,
    deleteAccount,
    refreshProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
