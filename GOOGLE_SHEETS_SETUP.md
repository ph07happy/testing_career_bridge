# Google Sheets, Drive & Apps Script Setup Guide

## Career Bridge — Rotaract District 3011

This document provides complete instructions for connecting the Career Bridge application with **Google Sheets**, **Google Drive (temporary file storage)**, and **Gmail** using **Google Apps Script** on the 100% free tier.

> [!NOTE]
> The full production script is also saved in [`google-apps-script/Code.gs`](./google-apps-script/Code.gs).
> Temporary Drive Root Folder ID: `1LC6KgAnd310q_nQZEdejDa8vKLgummS1` (auto-creates `applicant/` and `employer/` folders and per-user sub-folders).

---

## 1. Overview of Sheets Architecture

The integration follows a secure, serverless pattern that completely prevents exposing Google Service Account private keys or Google Cloud credentials to the React client:

```text
React Client (Browser)
      ↓ HTTP POST (no-cors, sanitized payload)
Google Apps Script Web App
      ↓ Authenticated Script Execution (Google Free Tier)
Google Sheets (Employer & Candidate Sheets) + Gmail (Free Confirmation Emails)
```

### Configured Google Sheets:
1. **Employer Job Postings Sheet**:
   - Sheet ID: `1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec`
2. **Applicant Applications Sheet**:
   - Sheet ID: `1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA`

---

## 2. Google Sheets Column Specifications

### Sheet 1: Employer Job Postings (`1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec`)
Set the first row (Row 1 Header) of your Google Sheet to:

| Column | Header Name | Description |
|---|---|---|
| A | **Job ID** | Unique ID (`JOB-XXXXXXXX`) |
| B | **Firm / Company Name** | Employer firm or organization |
| C | **Company / Firm Website** | Official website URL |
| D | **Job Profile** | Title / Designation |
| E | **Job Description** | Role description & responsibilities |
| F | **Prerequisite Skills** | Comma-separated required skills |
| G | **Number of Openings** | Integer count of openings |
| H | **Stipend / CTC** | Monthly stipend or annual compensation |
| I | **Deadline** | Application cutoff date (YYYY-MM-DD) |
| J | **Employer UID** | Firebase Authentication user UID |
| K | **Posted At** | ISO Timestamp of submission |
| L | **Status** | `Active`, `Closed`, or `Expired` |

---

### Sheet 2: Applicant Applications (`1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA`)
Set the first row (Row 1 Header) of your Google Sheet to:

| Column | Header Name | Description |
|---|---|---|
| A | **Application ID** | Unique ID (`APP-XXXXXXXX`) |
| B | **Job ID** | Associated Job ID |
| C | **Candidate UID** | Firebase Authentication candidate UID |
| D | **Employer UID** | Employer UID who owns the position |
| E | **Candidate Name** | Full name of applicant |
| F | **Email** | Applicant contact email |
| G | **Mobile** | Applicant phone number |
| H | **Skills** | Skills listed in applicant profile |
| I | **Portfolio URL** | Candidate website or portfolio |
| J | **LinkedIn URL** | Candidate LinkedIn profile |
| K | **Resume / CV Reference** | Secure resume storage link |
| L | **Job Profile** | Designation applied for |
| M | **Company Name** | Hiring organization name |
| N | **Applied At** | ISO Timestamp of submission |
| O | **Application Status** | `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`, `Withdrawn` |

---

## 3. Production Google Apps Script Code

1. Open your browser and navigate to [https://script.google.com/home](https://script.google.com/home).
2. Click **New project** and name it `Career Bridge Connector - District 3011`.
3. Replace the entire contents of `Code.gs` with the following production-ready script:

```javascript
/**
 * Career Bridge — Rotaract District 3011
 * Serverless Google Apps Script Web App Connector
 *
 * Responsibilities:
 * 1. Synchronizes job postings into Employer Google Sheet (1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec)
 * 2. Synchronizes candidate applications into Applicant Google Sheet (1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA)
 * 3. Sends confirmation emails via MailApp (Free Tier: 100 emails/day)
 */

const EMPLOYER_SHEET_ID = "1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec";
const APPLICANT_SHEET_ID = "1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA";

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "error",
        message: "No post data received"
      })).setMimeType(ContentService.MimeType.JSON);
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

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Job added to Google Sheet successfully",
        jobId: data.jobId
      })).setMimeType(ContentService.MimeType.JSON);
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

      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        message: "Application recorded in Google Sheet",
        applicationId: data.applicationId
      })).setMimeType(ContentService.MimeType.JSON);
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

        return ContentService.createTextOutput(JSON.stringify({
          status: "success",
          message: "Confirmation email sent"
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "ignored",
      message: "Unrecognized action"
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "online",
    service: "Career Bridge Google Apps Script Connector",
    initiative: "Rotaract District 3011"
  })).setMimeType(ContentService.MimeType.JSON);
}
```

---

## 4. Deploying the Web App

Follow these exact steps in the Google Apps Script editor:

1. Click **Deploy** (top right blue button) > **New deployment**.
2. Select type: **Web app** (gear icon).
3. Fill out the deployment configuration:
   - **Description**: `Career Bridge Production Web App v1.0`
   - **Execute as**: `Me (your-google-account@gmail.com)`
   - **Who has access**: `Anyone` *(Note: This allows the React client to POST sanitized job and candidate applications without requiring OAuth login popups)*.
4. Click **Deploy**.
5. When prompted, click **Authorize access**, select your Google account, click **Advanced**, and proceed to `Career Bridge Connector (unsafe)`.
6. Copy the generated **Web App URL** (format: `https://script.google.com/macros/s/AKfycbx.../exec`).

---

## 5. Connecting Web App to Frontend

1. Open your local `.env` file in the `career_bridge` directory.
2. Set `VITE_GOOGLE_APPS_SCRIPT_URL` to your Web App URL:
   ```bash
   VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ACTUAL_DEPLOYMENT_ID/exec
   ```
3. Rebuild the application:
   ```bash
   npm run build
   ```

---

## 6. Free-Tier Quota & Operational Limits

| Feature | Google Free Tier Quota | Notes |
|---|---|---|
| **Spreadsheet Cell Limit** | 10,000,000 cells per sheet | Virtually unlimited for normal district operations |
| **Google Apps Script Triggers** | 90 minutes / day | More than enough for synchronous HTTP additions |
| **MailApp.sendEmail** | 100 recipient emails / day | Suitable for active hiring campaigns; resets daily at midnight PT |
| **Simultaneous Web App Calls** | 30 simultaneous requests | Handled smoothly by client-side asynchronous dispatch |

---

## 7. Security & Privacy Guarantees

- **No Passwords**: Candidate and employer passwords are never synced or passed to Google Sheets.
- **No Secret Tokens**: Authentication tokens and API secrets are never included in payloads.
- **Sanitized Values**: All inputs undergo HTML entity stripping and trim sanitization before transmission.
