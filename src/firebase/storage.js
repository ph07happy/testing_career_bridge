import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './config';
import { sanitizeStorageFileName } from '../utils/security';
import { validateFile, validateImageFile } from '../utils/validators';
import { STORAGE_CONFIG, USER_ROLES } from '../utils/constants';
import { driveStorageService } from '../services/driveStorageService';

const useGoogleDriveStorage = () => STORAGE_CONFIG.PROVIDER === 'gdrive';

const deleteFirebasePrefix = async (prefixPath) => {
  if (!isFirebaseConfigured || !storage) return;
  try {
    const folderRef = ref(storage, prefixPath);
    const listRes = await listAll(folderRef);
    await Promise.all([
      ...listRes.items.map((itemRef) => deleteObject(itemRef).catch(() => {})),
      ...listRes.prefixes.map((subRef) => deleteFirebasePrefix(subRef.fullPath))
    ]);
  } catch (e) {
    console.warn('Firebase storage folder cleanup warning:', e);
  }
};

export const uploadResumeFile = async (candidateUid, file, options = {}) => {
  const validationError = validateFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanName = sanitizeStorageFileName(file.name);
  const storagePath = `resumes/${candidateUid}/${cleanName}`;

  // Temporary Google Drive storage mode
  if (useGoogleDriveStorage()) {
    return driveStorageService.uploadFile({
      role: STORAGE_CONFIG.ROLE_FOLDERS.APPLICANT,
      uid: candidateUid,
      userName: options.userName,
      existingFolderId: options.existingFolderId,
      fileCategory: 'resume',
      file,
      cleanName
    });
  }

  // Firebase Storage mode
  if (isFirebaseConfigured && storage) {
    const fileRef = ref(storage, storagePath);
    const metadata = {
      contentType: file.type || 'application/pdf',
      customMetadata: {
        candidateUid,
        originalName: file.name,
        uploadedAt: new Date().toISOString()
      }
    };
    const snapshot = await uploadBytes(fileRef, file, metadata);
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return {
      fileName: file.name,
      storagePath,
      downloadUrl,
      fileSize: file.size,
      mimeType: file.type,
      provider: 'firebase',
      uploadedAt: new Date().toISOString()
    };
  }

  // Local URL fallback for development
  const objectUrl = URL.createObjectURL(file);
  return {
    fileName: file.name,
    storagePath,
    downloadUrl: objectUrl,
    fileSize: file.size,
    mimeType: file.type,
    provider: 'local',
    uploadedAt: new Date().toISOString()
  };
};

export const deleteResumeFile = async (storagePath, fileId = null) => {
  if (fileId || (storagePath && storagePath.startsWith('gdrive://')) || useGoogleDriveStorage()) {
    if (fileId) {
      await driveStorageService.deleteFile(fileId);
    }
    if (!storagePath || storagePath.startsWith('gdrive://')) {
      return true;
    }
  }

  if (isFirebaseConfigured && storage && storagePath && !storagePath.startsWith('gdrive://')) {
    try {
      const fileRef = ref(storage, storagePath);
      await deleteObject(fileRef);
      return true;
    } catch (e) {
      console.warn('Storage delete warning:', e);
      return false;
    }
  }
  return true;
};

export const uploadProfilePicFile = async (role, uid, file, options = {}) => {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanName = `profile_pic_${sanitizeStorageFileName(file.name)}`;
  const safeRole = role === USER_ROLES.EMPLOYER ? 'employer' : 'applicant';
  const storagePath = `profile_pics/${safeRole}/${uid}/${cleanName}`;

  // Temporary Google Drive storage mode
  if (useGoogleDriveStorage()) {
    return driveStorageService.uploadFile({
      role: safeRole,
      uid,
      userName: options.userName,
      existingFolderId: options.existingFolderId,
      fileCategory: 'profile_pic',
      file,
      cleanName
    });
  }

  // Firebase Storage mode
  if (isFirebaseConfigured && storage) {
    const fileRef = ref(storage, storagePath);
    const metadata = {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        uid,
        role: safeRole,
        originalName: file.name,
        uploadedAt: new Date().toISOString()
      }
    };
    const snapshot = await uploadBytes(fileRef, file, metadata);
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return {
      fileName: file.name,
      storagePath,
      downloadUrl,
      fileSize: file.size,
      mimeType: file.type,
      provider: 'firebase',
      uploadedAt: new Date().toISOString()
    };
  }

  // Local Data URL fallback
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  return {
    fileName: file.name,
    storagePath,
    downloadUrl: dataUrl,
    fileSize: file.size,
    mimeType: file.type,
    provider: 'local',
    uploadedAt: new Date().toISOString()
  };
};

export const deleteProfilePicFile = async (storagePath, fileId = null) => {
  return deleteResumeFile(storagePath, fileId);
};

export const deleteUserStorage = async ({ role, uid, userProfile }) => {
  const safeRole = role === USER_ROLES.EMPLOYER ? 'employer' : 'applicant';
  const fileIds = [];

  if (userProfile?.profilePicFileId) {
    fileIds.push(userProfile.profilePicFileId);
  }
  if (Array.isArray(userProfile?.resumes)) {
    userProfile.resumes.forEach((r) => {
      if (r?.fileId) fileIds.push(r.fileId);
    });
  }

  // Clean up Google Drive folder & files if Drive was used or is active
  if (useGoogleDriveStorage() || userProfile?.driveFolderId || fileIds.length > 0) {
    try {
      await driveStorageService.deleteUserFolder({
        role: safeRole,
        uid,
        folderId: userProfile?.driveFolderId,
        fileIds
      });
    } catch (err) {
      console.warn('Google Drive account folder cleanup warning:', err);
    }
  }

  // Also clean up Firebase Storage paths if Firebase Storage is active or has files
  if (isFirebaseConfigured && storage) {
    if (userProfile?.profilePicStoragePath && !userProfile.profilePicStoragePath.startsWith('gdrive://')) {
      await deleteResumeFile(userProfile.profilePicStoragePath).catch(() => {});
    }
    if (Array.isArray(userProfile?.resumes)) {
      await Promise.all(
        userProfile.resumes
          .filter((r) => r?.storagePath && !r.storagePath.startsWith('gdrive://'))
          .map((r) => deleteResumeFile(r.storagePath).catch(() => {}))
      );
    }
    await deleteFirebasePrefix(`resumes/${uid}`);
    await deleteFirebasePrefix(`profile_pics/${safeRole}/${uid}`);
  }

  return true;
};
