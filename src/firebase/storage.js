import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './config';
import { sanitizeStorageFileName } from '../utils/security';
import { validateFile } from '../utils/validators';

export const uploadResumeFile = async (candidateUid, file) => {
  const validationError = validateFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const cleanName = sanitizeStorageFileName(file.name);
  const storagePath = `resumes/${candidateUid}/${cleanName}`;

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
    uploadedAt: new Date().toISOString()
  };
};

export const deleteResumeFile = async (storagePath) => {
  if (isFirebaseConfigured && storage && storagePath) {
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
