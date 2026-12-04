/**
 * Career Bridge — Rotaract District 3011
 * Serverless Google Apps Script Web App Connector
 *
 * Responsibilities:
 * 1. Synchronizes job postings into Employer Google Sheet (1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec)
 * 2. Synchronizes candidate applications into Applicant Google Sheet (1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA)
 * 3. Sends confirmation emails via MailApp (Free Tier: 100 emails/day)
 * 4. Temporary Google Drive file storage under root folder (1LC6KgAnd310q_nQZEdejDa8vKLgummS1)
 *    with automatic `applicant` and `employer` folders and per-user sub-folders.
 */

const EMPLOYER_SHEET_ID = "1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec";
const APPLICANT_SHEET_ID = "1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA";
const DRIVE_ROOT_FOLDER_ID = "1LC6KgAnd310q_nQZEdejDa8vKLgummS1";

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Helper: finds an existing non-trashed subfolder by exact name or creates it.
 */
function getOrCreateSubFolder(parentFolder, folderName) {
  const folders = parentFolder.getFoldersByName(folderName);
  while (folders.hasNext()) {
    const f = folders.next();
    if (!f.isTrashed()) {
      return f;
    }
  }
  return parentFolder.createFolder(folderName);
}

/**
 * Ensures the two top-level role folders (`applicant` and `employer`) exist
 * inside DRIVE_ROOT_FOLDER_ID. You can also run this manually once from the Apps Script editor.
 */
function initializeDriveFolders(rootFolderId) {
  const targetRootId = rootFolderId || DRIVE_ROOT_FOLDER_ID;
  const rootFolder = DriveApp.getFolderById(targetRootId);
  const applicantFolder = getOrCreateSubFolder(rootFolder, "applicant");
  const employerFolder = getOrCreateSubFolder(rootFolder, "employer");

  return {
    rootFolderId: targetRootId,
    applicantFolderId: applicantFolder.getId(),
    employerFolderId: employerFolder.getId()
  };
}

/**
 * Finds or creates a user-specific subfolder inside `applicant` or `employer`.
 */
function getOrCreateUserFolder(rootFolderId, role, uid, userName, existingFolderId) {
  const targetRootId = rootFolderId || DRIVE_ROOT_FOLDER_ID;
  const rootFolder = DriveApp.getFolderById(targetRootId);

  // Ensure both `applicant` and `employer` exist
  const applicantFolder = getOrCreateSubFolder(rootFolder, "applicant");
  const employerFolder = getOrCreateSubFolder(rootFolder, "employer");
  const roleFolder = role === "employer" ? employerFolder : applicantFolder;

  // 1. Try cached folderId first
  if (existingFolderId) {
    try {
      const existing = DriveApp.getFolderById(existingFolderId);
      if (existing && !existing.isTrashed()) {
        return { roleFolder, userFolder: existing };
      }
    } catch (e) {
      // Fall through to lookup/creation
    }
  }

  // 2. Search for an existing subfolder belonging to this uid (ends with _<uid> or equals <uid>)
  const safeUid = String(uid || "user").replace(/[^a-zA-Z0-9_-]/g, "");
  const suffix = "_" + safeUid;
  const subFolders = roleFolder.getFolders();
  while (subFolders.hasNext()) {
    const folder = subFolders.next();
    if (!folder.isTrashed()) {
      const name = folder.getName();
      if (name === safeUid || name.endsWith(suffix)) {
        return { roleFolder, userFolder: folder };
      }
    }
  }

  // 3. Create a fresh user subfolder
  const cleanUserName = String(userName || "user")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .substring(0, 32) || "user";
  const folderName = cleanUserName + "_" + safeUid;
  const userFolder = roleFolder.createFolder(folderName);

  return { roleFolder, userFolder };
}

/**
 * Permanently removes a Drive item if Advanced Drive Service is enabled,
 * otherwise moves it to Trash.
 */
function removeOrTrashById(id, isFolder) {
  try {
    if (typeof Drive !== "undefined" && Drive.Files && typeof Drive.Files.remove === "function") {
      Drive.Files.remove(id);
      return true;
    }
  } catch (e) {
    // Fallback to setTrashed below
  }

  try {
    const item = isFolder ? DriveApp.getFolderById(id) : DriveApp.getFileById(id);
    if (item && !item.isTrashed()) {
      item.setTrashed(true);
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Recursively deletes/trashes all files and subfolders inside a folder, then the folder itself.
 */
function purgeFolder(folder) {
  let deletedFilesCount = 0;
  let freedBytes = 0;

  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    freedBytes += file.getSize() || 0;
    if (removeOrTrashById(file.getId(), false)) {
      deletedFilesCount += 1;
    }
  }

  const subFolders = folder.getFolders();
  while (subFolders.hasNext()) {
    const sub = subFolders.next();
    const res = purgeFolder(sub);
    deletedFilesCount += res.deletedFilesCount;
    freedBytes += res.freedBytes;
  }

  removeOrTrashById(folder.getId(), true);
  return { deletedFilesCount, freedBytes };
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: "error", message: "No post data received" });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;

    // 1. Action: ADD_JOB
    if (action === "ADD_JOB") {
      const data = payload.data;
      const sheet = SpreadsheetApp.openById(EMPLOYER_SHEET_ID).getActiveSheet();

      sheet.appendRow([
        data.jobId || "",
        data.firmName || "",
        data.website || "",
        data.jobProfile || "",
        data.jobDescription || "",
        data.skills || "",
        data.openings || "",
        data.stipend || "",
        data.deadline || "",
        data.employerUid || "",
        data.postedAt || new Date().toISOString(),
        data.status || "Active"
      ]);

      return jsonResponse({
        status: "success",
        message: "Job added to Google Sheet successfully",
        jobId: data.jobId
      });
    }

    // 2. Action: ADD_APPLICATION
    if (action === "ADD_APPLICATION") {
      const data = payload.data;
      const sheet = SpreadsheetApp.openById(APPLICANT_SHEET_ID).getActiveSheet();

      sheet.appendRow([
        data.applicationId || "",
        data.jobId || "",
        data.candidateUid || "",
        data.employerUid || "",
        data.candidateName || "",
        data.email || "",
        data.mobile || "",
        data.skills || "",
        data.portfolioUrl || "",
        data.linkedInUrl || "",
        data.resumeUrl || "",
        data.jobProfile || "",
        data.companyName || "",
        data.appliedAt || new Date().toISOString(),
        data.status || "Applied"
      ]);

      return jsonResponse({
        status: "success",
        message: "Application recorded in Google Sheet",
        applicationId: data.applicationId
      });
    }

    // 3. Action: DISPATCH EMAIL (JOB_POSTED_EMAIL / APPLICATION_SUBMITTED_EMAIL)
    if (action === "JOB_POSTED_EMAIL" || action === "APPLICATION_SUBMITTED_EMAIL") {
      if (payload.toEmail && payload.subject && payload.message) {
        MailApp.sendEmail({
          to: payload.toEmail,
          subject: payload.subject,
          body: payload.message,
          name: "Career Bridge — Rotaract District 3011"
        });

        return jsonResponse({
          status: "success",
          message: "Confirmation email sent"
        });
      }
    }

    // 4. Action: INIT_DRIVE_FOLDERS
    if (action === "INIT_DRIVE_FOLDERS") {
      const folders = initializeDriveFolders(payload.rootFolderId);
      return jsonResponse({
        status: "success",
        ...folders
      });
    }

    // 5. Action: UPLOAD_FILE (Temporary Google Drive Storage)
    if (action === "UPLOAD_FILE") {
      const role = payload.role === "employer" ? "employer" : "applicant";
      const uid = payload.uid;
      if (!uid || !payload.base64Data || !payload.fileName) {
        return jsonResponse({ status: "error", message: "Missing required file upload parameters" });
      }

      const { roleFolder, userFolder } = getOrCreateUserFolder(
        payload.rootFolderId,
        role,
        uid,
        payload.userName,
        payload.existingFolderId
      );

      const bytes = Utilities.base64Decode(payload.base64Data);
      const blob = Utilities.newBlob(
        bytes,
        payload.mimeType || "application/octet-stream",
        payload.fileName
      );
      const file = userFolder.createFile(blob);

      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {
        // Fallback if domain restricts link sharing
      }

      const fileId = file.getId();
      const folderId = userFolder.getId();
      const isImage = (payload.mimeType || "").indexOf("image/") === 0 || payload.fileCategory === "profile_pic";
      const viewUrl = "https://drive.google.com/file/d/" + fileId + "/view";
      const downloadUrl = isImage
        ? "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w500"
        : viewUrl;

      return jsonResponse({
        status: "success",
        fileId: fileId,
        folderId: folderId,
        roleFolderId: roleFolder.getId(),
        folderName: userFolder.getName(),
        storagePath: "gdrive://" + role + "/" + userFolder.getName() + "/" + payload.fileName,
        viewUrl: viewUrl,
        downloadUrl: downloadUrl,
        fileSize: file.getSize()
      });
    }

    // 6. Action: DELETE_FILE
    if (action === "DELETE_FILE") {
      if (!payload.fileId) {
        return jsonResponse({ status: "error", message: "Missing fileId" });
      }
      const deleted = removeOrTrashById(payload.fileId, false);
      return jsonResponse({
        status: deleted ? "success" : "error",
        fileId: payload.fileId
      });
    }

    // 7. Action: DELETE_USER_FOLDER (Account Deletion Space Cleanup)
    if (action === "DELETE_USER_FOLDER") {
      const role = payload.role === "employer" ? "employer" : "applicant";
      const uid = payload.uid;
      const targetRootId = payload.rootFolderId || DRIVE_ROOT_FOLDER_ID;
      let targetFolder = null;

      if (payload.folderId) {
        try {
          const f = DriveApp.getFolderById(payload.folderId);
          if (f && !f.isTrashed()) targetFolder = f;
        } catch (e) {}
      }

      if (!targetFolder && uid) {
        try {
          const rootFolder = DriveApp.getFolderById(targetRootId);
          const roleFolders = rootFolder.getFoldersByName(role);
          if (roleFolders.hasNext()) {
            const roleFolder = roleFolders.next();
            const safeUid = String(uid).replace(/[^a-zA-Z0-9_-]/g, "");
            const suffix = "_" + safeUid;
            const subs = roleFolder.getFolders();
            while (subs.hasNext()) {
              const sub = subs.next();
              const name = sub.getName();
              if (!sub.isTrashed() && (name === safeUid || name.endsWith(suffix))) {
                targetFolder = sub;
                break;
              }
            }
          }
        } catch (e) {}
      }

      let result = { deletedFilesCount: 0, freedBytes: 0 };
      if (targetFolder) {
        result = purgeFolder(targetFolder);
      }

      // Also clean up any individual fileIds passed as fallback
      if (Array.isArray(payload.fileIds)) {
        payload.fileIds.forEach(function (fid) {
          if (fid) {
            removeOrTrashById(fid, false);
          }
        });
      }

      return jsonResponse({
        status: "success",
        message: "User Drive folder and files cleared",
        ...result
      });
    }

    return jsonResponse({ status: "ignored", message: "Unrecognized action" });
  } catch (err) {
    return jsonResponse({
      status: "error",
      message: err.toString()
    });
  }
}

function doGet(e) {
  return jsonResponse({
    status: "online",
    service: "Career Bridge Google Apps Script Connector",
    initiative: "Rotaract District 3011",
    driveRootFolderId: DRIVE_ROOT_FOLDER_ID
  });
}
