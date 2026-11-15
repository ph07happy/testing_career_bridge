# SECURITY — CAREER BRIDGE

## Application Security Architecture & OWASP Controls
**Career Bridge — An Initiative by Rotaract District 3011**

Common application-level security controls have been implemented and tested across the Career Bridge platform in alignment with OWASP Top 10 standards.

---

## 1. Security Architecture Principles

1. **Principle of Least Privilege**: Users are granted only the minimum permissions necessary for their designated role (`employer` or `jobFinder`).
2. **Never Trust the Client**: Frontend checks are accompanied by strict Cloud Firestore Security Rules and Cloud Storage Security Rules.
3. **Zero Secret Exposure**: No private keys, service account tokens, database passwords, or administrative tokens exist in client-side code.
4. **Defense in Depth**: Layered validation: Client HTML5 -> React Validator -> Input Sanitizer -> Firebase Security Rules.

---

## 2. Threat Mitigation Matrix

| Threat Category | Potential Attack Vector | Applied Mitigation in Career Bridge |
|---|---|---|
| **Cross-Site Scripting (XSS)** | Malicious HTML/JS injected into job description or applicant names | `sanitizeInput()` strips `<script>`, `<iframe>`, and encodes `<` and `>` into HTML entities. React JSX auto-escapes expressions. |
| **Broken Access Control & IDOR** | Employer viewing other employers' applicants; candidate altering job status | `firestore.rules` verifies `resource.data.employerUid == request.auth.uid`. Candidates can only withdraw their own application. |
| **Privilege Escalation** | Job Finder updating their role to `employer` | `firestore.rules` enforces `request.resource.data.role == resource.data.role` on user profile updates. |
| **Malicious File Uploads** | Uploading `.exe`, `.sh`, or oversized binaries as resumes | `storage.rules` and `validators.js` restrict files to PDF/DOC/DOCX under 5MB. Executables and dangerous extensions rejected. |
| **Weak Password Attacks** | Brute force or dictionary attacks on weak passwords | Strict regex: `^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$`. Enforces 8+ chars, upper, lower, number, special character. |
| **Credential Exposure** | Hardcoded Firebase Admin secrets or Sheets service accounts | Zero admin secrets in frontend. Client interacts with Google Sheets via serverless Google Apps Script proxy. |
| **Clickjacking** | Rendering site in malicious `<iframe>` | `firebase.json` headers specify `X-Frame-Options: DENY` and `X-Content-Type-Options: nosniff`. |
| **Open Redirects** | External links leading to malicious domains | `isSafeExternalUrl()` validates protocols (`http:` / `https:`). All external links open with `target="_blank" rel="noopener noreferrer"`. |
| **Information Leakage** | Exposing passwords or sensitive tokens in Sheets | Google Sheets sync payloads explicitly omit passwords, auth tokens, and session identifiers. |
| **Duplicate Application Abuse** | Repeated submissions spamming employers | `applicationService.submitApplication()` executes duplicate existence check before writing new application record. |

---

## 3. Cloud Firestore Security Rules Summary

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 1. Users collection: Owner only updates profile, role is immutable
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth.uid == userId && request.resource.data.role == resource.data.role;
      allow delete: if false;
    }

    // 2. Jobs directory: Active jobs public; updates restricted to job owner
    match /jobs/{jobId} {
      allow read: if resource.data.status == 'Active' || (request.auth != null && resource.data.employerUid == request.auth.uid);
      allow create: if request.auth != null && request.resource.data.employerUid == request.auth.uid;
      allow update: if request.auth != null && resource.data.employerUid == request.auth.uid;
      allow delete: if request.auth != null && resource.data.employerUid == request.auth.uid;
    }

    // 3. Applications: Only applicant or job owner employer can read
    match /applications/{applicationId} {
      allow read: if request.auth != null &&
        (resource.data.candidateUid == request.auth.uid || resource.data.employerUid == request.auth.uid);
      allow create: if request.auth != null && request.resource.data.candidateUid == request.auth.uid;
      allow update: if request.auth != null &&
        (resource.data.employerUid == request.auth.uid ||
         (resource.data.candidateUid == request.auth.uid && request.resource.data.status == 'Withdrawn'));
      allow delete: if false;
    }
  }
}
```

---

## 4. Cloud Storage Security Rules Summary

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /resumes/{candidateUid}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null &&
                      request.auth.uid == candidateUid &&
                      request.resource.size <= 5 * 1024 * 1024 &&
                      (request.resource.contentType.matches('application/pdf') ||
                       request.resource.contentType.matches('application/msword') ||
                       request.resource.contentType.matches('application/vnd.openxmlformats-officedocument.wordprocessingml.document'));
      allow delete: if request.auth != null && request.auth.uid == candidateUid;
    }
  }
}
```

---

## 5. Security Incident Response Protocol

If an unexpected vulnerability is discovered:
1. Revoke and rotate client credentials via the Firebase Console (Authorized Domains).
2. Tighten `firestore.rules` to disallow affected operations.
3. Check Google Apps Script version history and redeploy.
4. Notify the Rotaract District 3011 Technology Committee.
