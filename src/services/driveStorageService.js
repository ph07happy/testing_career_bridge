/**
 * Temporary Google Drive Storage Service — Career Bridge
 * Uses Google Apps Script Web App to store files in Google Drive
 * under root folder (1LC6KgAnd310q_nQZEdejDa8vKLgummS1) with
 * `applicant` and `employer` role folders and per-user sub-folders.
 *
 * Once Firebase Storage is enabled, switch VITE_STORAGE_PROVIDER=firebase.
 */
import { STORAGE_CONFIG } from '../utils/constants';

const APPS_SCRIPT_URL = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL;

const isAppsScriptConfigured = () =>
  Boolean(APPS_SCRIPT_URL && !APPS_SCRIPT_URL.includes('your_deployment_id'));

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file for upload.'));
    reader.readAsDataURL(file);
  });

const buildSafeFolderName = (userName, uid) => {
  const cleanUser = (userName || 'user')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 32) || 'user';
  return `${cleanUser}_${uid}`;
};

export const driveStorageService = {
  /**
   * Ensures `applicant` and `employer` folders exist inside the root Google Drive folder.
   */
  async ensureRoleFolders() {
    if (!isAppsScriptConfigured()) {
      return { success: true, simulated: true };
    }

    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'INIT_DRIVE_FOLDERS',
        rootFolderId: STORAGE_CONFIG.GOOGLE_DRIVE_ROOT_FOLDER_ID
      })
    });
    const data = await res.json();
    if (data.status !== 'success') {
      throw new Error(data.message || 'Failed to initialize Google Drive folders.');
    }
    return data;
  },

  /**
   * Uploads a file into `<rootFolder>/<role>/<userSubfolder>/<cleanName>`
   */
  async uploadFile({
    role,
    uid,
    userName,
    existingFolderId,
    fileCategory = 'resume',
    file,
    cleanName
  }) {
    const safeRole = role === STORAGE_CONFIG.ROLE_FOLDERS.EMPLOYER
      ? STORAGE_CONFIG.ROLE_FOLDERS.EMPLOYER
      : STORAGE_CONFIG.ROLE_FOLDERS.APPLICANT;

    const dataUrl = await fileToDataUrl(file);
    const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

    if (isAppsScriptConfigured()) {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'UPLOAD_FILE',
          rootFolderId: STORAGE_CONFIG.GOOGLE_DRIVE_ROOT_FOLDER_ID,
          role: safeRole,
          uid,
          userName: userName || 'user',
          existingFolderId: existingFolderId || '',
          fileCategory,
          fileName: cleanName,
          mimeType: file.type || 'application/octet-stream',
          base64Data
        })
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error('Invalid response from Google Apps Script Drive endpoint.');
      }

      if (!response.ok || data.status !== 'success') {
        throw new Error(data?.message || 'Google Drive upload failed.');
      }

      return {
        fileName: file.name,
        storagePath: data.storagePath,
        downloadUrl: data.downloadUrl,
        viewUrl: data.viewUrl,
        fileId: data.fileId,
        folderId: data.folderId,
        fileSize: file.size,
        mimeType: file.type,
        provider: 'gdrive',
        uploadedAt: new Date().toISOString()
      };
    }

    // Local development fallback when VITE_GOOGLE_APPS_SCRIPT_URL is not set
    const folderName = buildSafeFolderName(userName, uid);
    const storagePath = `gdrive://${safeRole}/${folderName}/${cleanName}`;
    const useDataUrl = fileCategory === 'profile_pic' || file.size <= 350 * 1024;
    const downloadUrl = useDataUrl ? dataUrl : URL.createObjectURL(file);

    console.info('[Google Drive Temp Storage Simulation] File saved to:', storagePath);

    return {
      fileName: file.name,
      storagePath,
      downloadUrl,
      viewUrl: downloadUrl,
      fileId: `local_file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      folderId: existingFolderId || `local_folder_${safeRole}_${uid}`,
      fileSize: file.size,
      mimeType: file.type,
      provider: 'gdrive-local',
      uploadedAt: new Date().toISOString()
    };
  },

  /**
   * Deletes a single file from Google Drive
   */
  async deleteFile(fileId) {
    if (!fileId || String(fileId).startsWith('local_')) {
      return true;
    }

    if (!isAppsScriptConfigured()) {
      return true;
    }

    try {
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'DELETE_FILE',
          fileId
        })
      });
      const data = await response.json();
      return data.status === 'success';
    } catch (err) {
      console.warn('Google Drive file delete warning:', err);
      return false;
    }
  },

  /**
   * Deletes the user's entire Google Drive subfolder & files to free up space
   */
  async deleteUserFolder({ role, uid, folderId, fileIds = [] }) {
    if (!isAppsScriptConfigured()) {
      console.info('[Google Drive Temp Storage Simulation] Cleared user folder:', {
        role,
        uid,
        folderId
      });
      return { success: true, simulated: true };
    }

    const safeRole = role === STORAGE_CONFIG.ROLE_FOLDERS.EMPLOYER
      ? STORAGE_CONFIG.ROLE_FOLDERS.EMPLOYER
      : STORAGE_CONFIG.ROLE_FOLDERS.APPLICANT;

    const cleanFileIds = (fileIds || []).filter((id) => id && !String(id).startsWith('local_'));

    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'DELETE_USER_FOLDER',
        rootFolderId: STORAGE_CONFIG.GOOGLE_DRIVE_ROOT_FOLDER_ID,
        role: safeRole,
        uid,
        folderId: folderId && !String(folderId).startsWith('local_') ? folderId : '',
        fileIds: cleanFileIds
      })
    });

    const data = await response.json();
    if (data.status !== 'success') {
      throw new Error(data.message || 'Failed to clean up Google Drive folder.');
    }
    return data;
  }
};
