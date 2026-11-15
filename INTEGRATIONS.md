# INTEGRATIONS — CAREER BRIDGE

## Free-Tier Third-Party Services & Integration Protocols
**Career Bridge — An Initiative by Rotaract District 3011**

This document details all external integrations, architectural flows, credentials management, free-tier quotas, and failure-handling strategies.

---

## 1. Integration Matrix

| Integration | Tier / Service | Purpose | Quota / Limit | Failure Strategy |
|---|---|---|---|---|
| **Firebase Auth** | Spark (Free) | User accounts, sessions, password reset | Unlimited email/password users | Client feedback & session recovery |
| **Cloud Firestore** | Spark (Free) | NoSQL document database & RBAC | 50k reads, 20k writes, 1GB storage / day | Cached queries & local fallback |
| **Firebase Storage** | Spark (Free) | Candidate resume documents (PDF/DOC) | 5GB total storage, 1GB/day bandwidth | File size limit (5MB), 4 resumes cap |
| **Firebase Hosting** | Spark (Free) | Single-page static app delivery | 10GB storage, 360MB/day bandwidth | CDN caching & gzipped assets |
| **Google Sheets** | Free Google Account | Secondary data record & district tracking | 10,000,000 cells per workbook | Asynchronous background POST queue |
| **Google Apps Script**| Free Google Account | Webhook endpoint & email dispatch | 90 min/day runtime, 100 emails/day | `no-cors` mode, non-blocking UI |
| **EmailJS (Optional)**| Free Tier | Supplementary confirmation emails | 200 emails / month | Secondary fallback behind Apps Script |

---

## 2. Integration Deep-Dives

### 1. Firebase Spark Suite (Auth, Firestore, Storage, Hosting)

#### Purpose
Provides foundational backend services: user authentication, document storage for job listings and candidate profiles, object storage for candidate resumes, and low-latency global CDN hosting.

#### Credentials & Setup
- Configured via environment variables in `.env`:
  `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
- Client keys are restricted to the Firebase Web SDK.
- **Zero private keys**: Never import `firebase-admin` or include service account `.json` files in the frontend repository.

#### Quota & Free-Tier Parameters
- Authentication: Unlimited email/password sign-ins.
- Firestore: 50,000 document reads, 20,000 document writes, 20,000 document deletes per day.
- Storage: 5 GB total stored files; 1 GB per day egress.
- Hosting: 10 GB total hosted site storage; 360 MB per day bandwidth.

#### Failure Handling
- If Firebase services are temporarily unreachable, `src/firebase/config.js` and `firestore.js` fail gracefully and notify the user via `Toast` rather than throwing uncaught client runtime exceptions.

---

### 2. Google Sheets & Google Apps Script

#### Purpose
Mirrors all published job profiles into the district's Employer Sheet (`1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec`) and all candidate applications into the Job Finder Sheet (`1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA`).

#### Architecture
```text
Browser Client (React) 
   ↓ fetch(APPS_SCRIPT_URL, { mode: 'no-cors' })
Google Apps Script Web App (doPost)
   ↓ SpreadsheetApp.openById()
Target District Google Sheet
```

#### Credentials & Security
- The browser never interacts directly with Google Sheets API v4 using a service account private key.
- The Google Apps Script Web App runs as the script owner and only accepts sanitized payloads with whitelisted actions (`ADD_JOB`, `ADD_APPLICATION`, `JOB_POSTED_EMAIL`, `APPLICATION_SUBMITTED_EMAIL`).
- Passwords and auth tokens are explicitly stripped before transmission.

#### Quota & Free-Tier Parameters
- Google Sheets: 10 million cells per sheet (virtually unlimited for district hiring volume).
- Google Apps Script: 90 minutes of trigger execution time per day.
- Simultaneous connections: 30 concurrent requests.

#### Failure Handling
- If `VITE_GOOGLE_APPS_SCRIPT_URL` is empty, unconfigured, or the Google server returns an error, the client logs a notice to `console.info` and completes the user's primary application flow without interrupting the candidate or employer experience.

---

### 3. Email Notification System

#### Purpose
Sends professional transactional emails:
1. **Employer Job Posting Confirmation**: Confirms title, Job ID, openings, stipend, and deadline.
2. **Candidate Application Submission Confirmation**: Confirms role, firm name, Application ID, and date.

#### Mechanism & Providers
1. **Primary Provider (Google Apps Script `MailApp.sendEmail`)**:
   - 100 free emails per day under standard `@gmail.com` accounts; 1,500/day under Google Workspace.
   - Cost: 100% Free.
2. **Secondary Provider (EmailJS Free Tier)**:
   - 200 free emails per month.
   - Configured via `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY`.
3. **Local Dev Simulator**:
   - If neither provider is configured, the service logs structured email payloads to `console.info` with recipient, subject, and body for local QA testing.

#### Failure Handling
- All email dispatch calls are executed asynchronously (`.catch()`) so that network latencies or daily email quota exhaustion never abort the primary database transaction.

---

### 4. Git & GitHub Integration

#### Purpose
Tracks source code revisions, maintains atomic milestone commits, and supports open collaboration.

#### Protocol & Secrets Guard
- Strict `.gitignore` excludes `.env`, `node_modules/`, `dist/`, `firebase-debug.log`, and any `.pem`/`.json` keys.
- Secret scanning is executed prior to any push to guarantee zero credential leakage.
