import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToAuth } from '../firebase/auth';
import { getFirestoreDoc } from '../firebase/firestore';
import { authService } from '../services/authService';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthPopupOpen, setIsAuthPopupOpen] = useState(false);

  // Automatically check authentication state on load
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Fetch user metadata & role
          const userDoc = await getFirestoreDoc('users', user.uid);
          const userRole = userDoc?.role || null;
          setRole(userRole);

          if (userRole === USER_ROLES.EMPLOYER) {
            const empProfile = await getFirestoreDoc('employers', user.uid);
            setUserProfile(empProfile);
          } else if (userRole === USER_ROLES.JOB_FINDER) {
            const applicantProfile = await getFirestoreDoc('jobFinders', user.uid);
            setUserProfile(applicantProfile);
          } else {
            setUserProfile(null);
          }
        } catch (error) {
          console.warn('Error loading user profile:', error);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const registerEmployer = async (formData) => {
    const res = await authService.registerEmployer(formData);
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const registerJobFinder = async (formData) => {
    const res = await authService.registerJobFinder(formData);
    setCurrentUser(res.user);
    setRole(res.role);
    setUserProfile(res.profile);
    setIsAuthPopupOpen(false);
    return res;
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
    setUserProfile(null);
    setRole(null);
  };

  const refreshProfile = async () => {
    if (!currentUser) return;
    if (role === USER_ROLES.EMPLOYER) {
      const profile = await getFirestoreDoc('employers', currentUser.uid);
      setUserProfile(profile);
    } else if (role === USER_ROLES.JOB_FINDER) {
      const profile = await getFirestoreDoc('jobFinders', currentUser.uid);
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
    isJobFinder: role === USER_ROLES.JOB_FINDER,
    isAuthPopupOpen,
    openAuthPopup,
    closeAuthPopup,
    login,
    registerEmployer,
    registerJobFinder,
    logout,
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
