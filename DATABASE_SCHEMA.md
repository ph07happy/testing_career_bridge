# DATABASE_SCHEMA — CAREER BRIDGE

## Cloud Firestore NoSQL Architecture Specification
**Career Bridge — An Initiative by Rotaract District 3011**

This document details the database schema design, document definitions, field types, relationships, and access permissions for Cloud Firestore.

> [!IMPORTANT]
> **Password Storage Notice**: Passwords are **never stored** in Firestore documents or plain text files. All authentication credentials, hashing (Scrypt/PBKDF2), and session tokens are strictly managed by **Firebase Authentication**.

---

## 1. Schema Entity Relationship Overview

```text
users (Collection)
  ├── {userId} (Role Mapping)
  │
employers (Collection)
  ├── {userId} (Employer Profile)
  │     └── jobs (Referenced via employerUid)
  │
jobFinders (Collection)
  ├── {userId} (Job Finder Profile & Resumes)
  │     └── applications (Referenced via candidateUid)
  │
jobs (Collection)
  ├── {jobId} (Job Opportunities)
  │     └── applications (Referenced via jobId)
  │
applications (Collection)
  └── {applicationId} (Candidate Submissions)
```

---

## 2. Collection Schemas

### 1. `users` Collection
- **Collection Path**: `/users/{userId}`
- **Document ID**: Firebase Authentication User UID (`user.uid`)
- **Purpose**: Central account mapping for Role-Based Access Control (RBAC).

| Field | Type | Required | Purpose | Security / Access |
|---|---|---|---|---|
| `uid` | `string` | Yes | Firebase Auth UID | Readable by authenticated users; Writable only by owner |
| `email` | `string` | Yes | User registered email | Lowercase normalized email |
| `role` | `string` | Yes | Account role: `employer` or `jobFinder` | Immutable once set; prevents privilege escalation |
| `displayName` | `string` | Yes | Human-readable user name | Used across notifications and headers |
| `createdAt` | `string` / `timestamp` | Yes | Account creation timestamp | Audit trail |
| `updatedAt` | `string` / `timestamp` | No | Last modification timestamp | Audit trail |

---

### 2. `employers` Collection
- **Collection Path**: `/employers/{userId}`
- **Document ID**: Firebase Authentication User UID (`user.uid`)
- **Purpose**: Extended firm and recruiter profile information.

| Field | Type | Required | Purpose | Security / Access |
|---|---|---|---|---|
| `uid` | `string` | Yes | Firebase Auth UID | Read by authenticated users; Writable only by employer owner |
| `name` | `string` | Yes | Recruiter / Representative Name | Displayed on job postings |
| `firmName` | `string` | Yes | Company or Firm Name | Visible across public job cards |
| `mobile` | `string` | Yes | Recruiter contact number | Sanitized 10-14 digit string |
| `email` | `string` | Yes | Verified company email | Sourced from Auth record |
| `linkedIn` | `string` | Yes | LinkedIn profile URL | Validated HTTP/HTTPS URL |
| `totalJobsPosted` | `number` | Yes | Total positions created | Aggregated metric for dashboard |
| `activeJobs` | `number` | Yes | Currently active positions | Aggregated metric for dashboard |
| `createdAt` | `string` / `timestamp` | Yes | Profile creation date | Audit trail |

---

### 3. `jobFinders` Collection
- **Collection Path**: `/jobFinders/{userId}`
- **Document ID**: Firebase Authentication User UID (`user.uid`)
- **Purpose**: Candidate profile, academic credentials, skills, and resume metadata.

| Field | Type | Required | Purpose | Security / Access |
|---|---|---|---|---|
| `uid` | `string` | Yes | Firebase Auth UID | Read by owner and employers of applied jobs; Write by owner |
| `name` | `string` | Yes | Candidate full name | Displayed in application dashboards |
| `mobile` | `string` | Yes | Contact phone number | Sanitized mobile string |
| `email` | `string` | Yes | Verified email address | Sourced from Auth record |
| `skills` | `array<string>` | Yes | Array of possessed skills | Used for filtering and matching |
| `portfolioUrl` | `string` | No | Personal website or portfolio | Validated URL |
| `linkedInUrl` | `string` | No | LinkedIn profile URL | Validated URL |
| `resumes` | `array<map>` | Yes | Stored resumes (Max 4) | Array of resume metadata objects |
| `secondaryPassingYear` | `string` | No | 10th standard passing year | 4-digit academic year |
| `seniorSecondaryPassingYear` | `string` | No | 12th standard passing year | 4-digit academic year |
| `graduationPassingYear` | `string` | No | Graduation passing year | 4-digit academic year |
| `graduationCourse` | `string` | No | Degree / Course title | e.g. B.Tech, B.Com, BBA |
| `totalApplications` | `number` | Yes | Lifetime applications submitted | Aggregated dashboard metric |
| `createdAt` | `string` / `timestamp` | Yes | Account creation timestamp | Audit trail |

#### Structure of `resumes` Array Object:
```json
{
  "id": "res_1731720000000",
  "fileName": "John_Doe_Software_Resume.pdf",
  "storagePath": "resumes/{candidateUid}/1731720000000_Resume.pdf",
  "downloadUrl": "https://firebasestorage.googleapis.com/...",
  "fileSize": 1048576,
  "uploadedAt": "2026-11-16T03:15:00.000Z"
}
```

---

### 4. `jobs` Collection
- **Collection Path**: `/jobs/{jobId}`
- **Document ID**: Unique Job Identifier (`JOB-XXXXXXXX`)
- **Purpose**: Vocational opportunities and job profiles published by employers.

| Field | Type | Required | Purpose | Security / Access |
|---|---|---|---|---|
| `jobId` | `string` | Yes | Cryptographic Unique ID (`JOB-XXXXXXXX`) | Read by all if `status == 'Active'`; Write by employer owner |
| `employerUid` | `string` | Yes | UID of employer creator | Foreign key matching `employers` |
| `employerName` | `string` | Yes | Recruiter representative name | Denormalized for display performance |
| `employerEmail` | `string` | Yes | Recruiter contact email | Denormalized for notifications |
| `firmName` | `string` | Yes | Company / Firm Name | Displayed prominently on card |
| `jobProfile` | `string` | Yes | Designation / Title | Searchable indexed field |
| `jobDescription` | `string` | Yes | Detailed description | Full text overview |
| `stipend` | `string` | Yes | Compensation / CTC details | e.g. ₹15,000 / month, ₹4.5 LPA |
| `deadline` | `string` | Yes | Application cutoff (YYYY-MM-DD) | Evaluated for auto-expiry |
| `skills` | `array<string>` | Yes | Array of prerequisite skills | Used in tag filters |
| `openings` | `number` | Yes | Number of available positions | Integer >= 1 |
| `website` | `string` | No | Company website URL | Validated external URL |
| `status` | `string` | Yes | `Active`, `Closed`, `Expired`, `Draft` | Controls application availability |
| `applicationsCount` | `number` | Yes | Total candidate applications | Auto-incremented on submission |
| `createdAt` | `string` / `timestamp` | Yes | Publication timestamp | Used for sorting and 8-hour filter |

---

### 5. `applications` Collection
- **Collection Path**: `/applications/{applicationId}`
- **Document ID**: Unique Application Identifier (`APP-XXXXXXXX`)
- **Purpose**: Candidate submissions submitted to active job postings.

| Field | Type | Required | Purpose | Security / Access |
|---|---|---|---|---|
| `applicationId` | `string` | Yes | Unique ID (`APP-XXXXXXXX`) | Read by candidate owner or target employer; No public access |
| `jobId` | `string` | Yes | Foreign key to `jobs` collection | Used to group applications |
| `employerUid` | `string` | Yes | Foreign key to `employers` collection | Authorizes employer viewing |
| `candidateUid` | `string` | Yes | Foreign key to `jobFinders` collection | Authorizes candidate viewing |
| `jobProfile` | `string` | Yes | Job title applied for | Denormalized display field |
| `companyName` | `string` | Yes | Hiring organization name | Denormalized display field |
| `candidateName` | `string` | Yes | Full applicant name | Sourced from applicant profile |
| `email` | `string` | Yes | Applicant contact email | Sourced from applicant profile |
| `mobile` | `string` | Yes | Applicant contact mobile | Sourced from applicant profile |
| `skills` | `array<string>` | Yes | Candidate skills summary | Sourced from applicant profile |
| `portfolioUrl` | `string` | No | Candidate portfolio link | Validated external URL |
| `linkedInUrl` | `string` | No | Candidate LinkedIn link | Validated external URL |
| `resumeUrl` | `string` | Yes | Download URL for chosen resume | Secured Firebase Storage URL |
| `resumeName` | `string` | Yes | Original resume file name | Displayed in dashboard |
| `status` | `string` | Yes | `Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`, `Withdrawn` | Employer controlled; candidate can withdraw |
| `createdAt` | `string` / `timestamp` | Yes | Submission timestamp | Evaluated for duplicate protection |
| `statusUpdatedAt` | `string` / `timestamp` | No | Status change timestamp | Audit trail |
| `withdrawnAt` | `string` / `timestamp` | No | Timestamp of withdrawal | Audit trail |

---

## 3. Duplicate Application Prevention Strategy

Per Section 53 of the specification:
1. When a candidate clicks **Apply Now**, `applicationService.submitApplication()` queries `/applications` with constraints:
   - `jobId == targetJobId`
   - `candidateUid == currentUserId`
2. If an existing record is returned where `status != 'Withdrawn'`, the submission is **blocked immediately with a clear error notice**.
3. In addition, the frontend UI switches the button state from "Apply Now" to "Already Applied" and disables the trigger.
