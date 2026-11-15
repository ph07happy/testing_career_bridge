# Career Bridge

> **Career Bridge is an initiative by Rotaract District 3011.**  
> Built to bridge ambitious youth and growth-oriented employers through ethical vocational service, transparent employment opportunities, and a simple digital experience.

---

## 1. Project Overview

Career Bridge is a full-stack, production-ready web platform developed for **Rotaract District 3011** (Delhi, NCR, Haryana & surrounds). It is designed from the ground up to operate **100% on free-tier services** without requiring paid APIs, paid databases, or paid hosting.

The platform provides dedicated, role-protected workflows for **Employers** to post and manage job opportunities, and for **Job Finders (Candidates)** to curate up to 4 tailored resumes, browse vetted opportunities, and apply seamlessly.

---

## 2. Key Features

### For Employers:
- **Role-Based Authentication**: Secure onboarding with firm verification and LinkedIn validation.
- **Job Posting Pipeline**: Post opportunities with stipend, openings, deadline, skills, and unique `JOB-XXXXXXXX` generation.
- **District Google Sheet Sync**: Automatic real-time sync to the district's Employer Sheet (`1oaoTZ-ppfkUBYFUhFePBZBHxk8wdmAp4QBUBTrCAwec`).
- **Confirmation Emails**: Transactional job posting confirmation dispatched via free-tier mailer.
- **Applicant Management Dashboard**: Inspect candidates, view uploaded resumes, and progress candidate stages (`Applied`, `Under Review`, `Shortlisted`, `Interview`, `Selected`, `Rejected`).
- **CSV Export**: One-click export of applicant data sanitized of passwords or private tokens.
- **Job Lifecycle Controls**: Edit postings, close expired positions, or archive without corrupting applicant audit trails.

### For Job Finders (Candidates):
- **Candidate Profile**: Academic history (Secondary, Senior Secondary, Graduation Passing Year, Degree Course), skills, portfolio, and LinkedIn links.
- **Multi-Resume Management**: Upload, inspect, replace, and delete up to **4 distinct resumes/CVs** stored securely in Firebase Storage (PDF/DOC/DOCX, max 5MB).
- **Opportunity Discovery**: Fast, searchable catalog with skill filters, sorting (newest, deadline, openings), and pagination.
- **8-Hour Recent Postings Widget**: Real-time discovery of positions published within the previous 8 hours.
- **Duplicate Application Guard**: Algorithmic prevention of multiple active applications to the same job profile.
- **Application Tracking & Withdrawal**: Real-time status inspection with option to withdraw submissions.
- **Candidate Sheet Sync**: Submissions automatically mirrored into the district's Candidate Sheet (`1yAf6CAIDwME5ziiE1VMzkQo1J2HB8rWrMGCbf894gnA`).

### Branding & UI/UX:
- **Branding Palette**:
  - Primary Dark Blue: `#086288`
  - Secondary Blue: `#4D8DBA`
  - Light Blue: `#97D7FF`
  - Accent Cyan: `#46FEFC`
- **Typography**: Poppins font across all weights (`300`, `400`, `500`, `600`, `700`).
- **Slow Rotary Wheel Rotation**: Exactly **24 seconds per complete 360° rotation** (`animation: rotaryWheelSpin 24s linear infinite`, `transform-origin: center center`) serving as elegant Rotary branding.
- **About Curtain Reveal**: Vertical staggered block animation revealing District 3011's core vision.
- **Logo Route Transitions**: Centered Rotaract District 3011 logo animation on navigation.
- **First-Visit Auth Popup**: Small rounded modal providing quick sign-in or registration choices.
- **District Portal Link**: Prominent pill links to [rotaract3011.org](https://rotaract3011.org).

---

## 3. Technology Stack

- **Frontend**: React 18, Vite 5, React Router 6, CSS3, Lucide React, Canvas Confetti.
- **Backend & Cloud (100% Free Spark Tier)**:
  - **Firebase Authentication**: Dual-role user identity & session handling.
  - **Cloud Firestore**: Strict NoSQL document database with strict RBAC security rules.
  - **Firebase Storage**: Access-controlled resume bucket (max 5MB/file).
  - **Firebase Hosting**: High-speed CDN with custom domain support and SSL.
- **External Free Integrations**:
  - **Google Sheets**: Free secondary record storage.
  - **Google Apps Script**: Serverless webhook connector & free email dispatcher.
  - **EmailJS (Optional)**: Free-tier transactional email backup.

---

## 4. Getting Started

### Local Development Setup:
1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/career-bridge.git
   cd career-bridge
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Populate your Firebase Spark project credentials and Google Apps Script Web App URL.
4. **Start Vite development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

### Compiling Production Build:
```bash
npm run build
```
Verify the production build locally:
```bash
npm run preview
```

---

## 5. Deployment

Deploy to Firebase Hosting with one command:
```bash
firebase deploy
```
For complete step-by-step instructions, see [`DEPLOYMENT.md`](file:///d:/downloads/career_bridge/DEPLOYMENT.md).

---

## 6. Project Documentation Index

- [`PROJECT_STATUS.md`](file:///d:/downloads/career_bridge/PROJECT_STATUS.md) — Real-time milestone status.
- [`BUILD_STATE.md`](file:///d:/downloads/career_bridge/BUILD_STATE.md) — Persistent build recovery tracker.
- [`PROJECT_FILE_GUIDE.md`](file:///d:/downloads/career_bridge/PROJECT_FILE_GUIDE.md) — Catalog of all files, extensions, and responsibilities.
- [`FOLDER_STRUCTURE.md`](file:///d:/downloads/career_bridge/FOLDER_STRUCTURE.md) — Layer boundaries and architectural standards.
- [`DATABASE_SCHEMA.md`](file:///d:/downloads/career_bridge/DATABASE_SCHEMA.md) — Cloud Firestore entity schemas, fields, and permissions.
- [`INTEGRATIONS.md`](file:///d:/downloads/career_bridge/INTEGRATIONS.md) — Third-party free-tier parameters and failure strategies.
- [`GOOGLE_SHEETS_SETUP.md`](file:///d:/downloads/career_bridge/GOOGLE_SHEETS_SETUP.md) — Complete Apps Script code and sheets sync guide.
- [`SECURITY.md`](file:///d:/downloads/career_bridge/SECURITY.md) — OWASP threat mitigation matrix and security rules.
- [`SECURITY_AUDIT.md`](file:///d:/downloads/career_bridge/SECURITY_AUDIT.md) — Detailed dependency audit and risk assessment.
- [`PRIVACY.md`](file:///d:/downloads/career_bridge/PRIVACY.md) — User data collection, storage, and rights policy.
- [`DEPLOYMENT.md`](file:///d:/downloads/career_bridge/DEPLOYMENT.md) — Step-by-step Firebase deployment guide.

---

## 7. License & Attribution

Career Bridge is created and maintained as an open, vocational service initiative by **Rotaract District 3011**.  
Rotary Wheel and Rotaract logos are trademarks of **Rotary International**.
