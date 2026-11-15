# SECURITY_AUDIT — CAREER BRIDGE

## Security Assessment & Dependency Audit Report
**Career Bridge — An Initiative by Rotaract District 3011**
**Date of Audit**: 2026-11-16  
**Auditor**: Lead Full-Stack & Security Engineer

---

## 1. Executive Summary

A comprehensive application security audit was conducted covering source code, dependencies, data validation, access control policies, and third-party integrations.

Common application-level security controls have been implemented and tested. No plaintext passwords, API secrets, service account credentials, or unauthorized access vectors were identified in the codebase.

---

## 2. Dependency Audit (`npm audit` Analysis)

An automated audit of installed NPM packages was performed via `npm audit`:

```text
Summary of Findings:
- Total Packages Audited: 157
- High Severity Advisories: Upstream transitive dependencies in Firebase SDK (@grpc/grpc-js, undici)
- Moderate Severity Advisories: esbuild (dev server only), react-router (open redirect via backslash)
```

### Risk Assessment & Detailed Findings:

#### 1. `@grpc/grpc-js` & `undici` (High)
- **Origin**: Transitive dependencies of Firebase SDK v10 (`@firebase/auth`, `@firebase/firestore`, `@firebase/storage`).
- **Context**: Used internally by Firebase Web SDK for HTTP/2 and fetch streams in Node.js environments.
- **Production Impact in Web Browser**: **Negligible**. In a client-side browser bundle compiled by Vite, `@grpc/grpc-js` and `undici` are tree-shaken or polyfilled by standard browser `fetch` and `WebSocket` APIs. The Node.js-specific vulnerabilities do not execute in the user's browser.
- **Recommendation**: Upgrade to Firebase v11 when upstream breaking changes are stabilized.

#### 2. `esbuild` <= 0.24.2 (Moderate)
- **Origin**: Vite development server bundler.
- **Context**: GHSA-67mh-4wv8-2f99 applies only when running the local development server with `--host` exposed across an untrusted local network.
- **Production Impact**: **Zero**. Production deployments compile static assets into `dist/` and do not run `esbuild` in production.

#### 3. `react-router` (Moderate)
- **Origin**: `react-router-dom` v6.
- **Context**: Backslash redirect handling in `<Link>` or `useNavigate`.
- **Applied Mitigation**: All links and redirects in Career Bridge are validated through `isSafeExternalUrl()` and normalized path lookups. External redirects are restricted to verified protocols.

---

## 3. Subsystem Security Verification

| Subsystem | Verified Control | Status |
|---|---|---|
| **Authentication** | Passwords handled exclusively by Firebase Auth; complex password regex enforced; reset flow uses Firebase out-of-band email tokens. | [x] PASSED |
| **Authorization** | Strict RBAC enforced in `firestore.rules` and `ProtectedRoute.jsx`. Role escalation prevented by immutable role checking. | [x] PASSED |
| **Firestore Rules** | Zero permissive rules (`allow read, write: if true;` absent). All reads/writes bounded by UID and active job status checks. | [x] PASSED |
| **Storage Rules** | Resumes bounded by `request.auth.uid == candidateUid`, max size 5MB, strict MIME check (`application/pdf`, `msword`, `docx`). | [x] PASSED |
| **Input Sanitization** | `sanitizeInput()` strips script tags, iframe tags, and encodes HTML entities. Form objects sanitized prior to Firestore/Sheets submission. | [x] PASSED |
| **File Validation** | Client-side extension, MIME, and byte-size checks before dispatching upload stream. | [x] PASSED |
| **Secret Management** | Git repository scanned: zero service account private keys, zero passwords, zero GitHub tokens found. `.env` listed in `.gitignore`. | [x] PASSED |
| **Duplicate Prevention** | Application service queries existing records before submission; Apply button disabled for already-applied positions. | [x] PASSED |

---

## 4. Free-Tier Limitations & Security Trade-offs

1. **Email Rate Limiting**: Under the free tier, Google Apps Script allows 100 emails per day. In the event of a high-volume applicant surge exceeding 100 emails/day, email dispatch is caught gracefully without breaking database writes.
2. **Multi-Factor Authentication (MFA)**: Firebase Spark free tier does not include free SMS MFA. Account security relies on strong passwords and email verification.
3. **Automated Antivirus Scanning**: Free Firebase Storage does not include real-time server-side malware scanning. Career Bridge mitigates this by restricting file formats to document MIME types, prohibiting executable extensions (`.exe`, `.sh`, `.bat`), and enforcing a 5MB ceiling.

---

## 5. Future Hardening Recommendations

1. **Content Security Policy (CSP)**: Further tighten CSP in `firebase.json` once all third-party fonts and CDNs are frozen.
2. **VirusTotal API Integration**: Integrate a free-tier file hash check before saving uploaded candidate resumes.
3. **App Check**: Enable Firebase App Check with reCAPTCHA v3 or Cloudflare Turnstile to prevent automated script abuse against Firestore endpoints.
