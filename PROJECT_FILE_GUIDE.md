# PROJECT_FILE_GUIDE — CAREER BRIDGE

## Complete Architecture & File Mapping Reference
**Career Bridge — An Initiative by Rotaract District 3011**

This guide documents every important source and configuration file within the Career Bridge project repository.

---

## 1. Extension Reference Guide

| Extension | Full Form | Purpose | Responsibilities |
|---|---|---|---|
| `.jsx` | JavaScript XML | React Component Syntax | Declarative UI markup, interactive controls, stateful component trees |
| `.js` | JavaScript | Programmatic Application Logic | Domain models, Firebase client drivers, security utilities, formatting logic |
| `.css` | Cascading Style Sheets | Styling & Layout Specification | Color variables, typography, keyframe animations, mobile responsiveness |
| `.html` | HyperText Markup Language | Document Shell | Initial DOM tree, font prefetching, viewport meta tags, root container |
| `.json` | JavaScript Object Notation | Structured Data & Configuration | NPM package manifests, Firebase hosting definitions, index declarations |
| `.rules` | Security Rules Specification | Firebase Access Control DSL | Cloud Firestore and Cloud Storage authentication & authorization enforcement |
| `.env` | Environment Configuration | Key-Value Environment Settings | Client-safe Vite build variables (must never be committed to Git) |
| `.md` | Markdown Documentation | Human-Readable Documentation | Architecture guides, deployment playbooks, privacy policies, audit records |

---

## 2. Comprehensive File Catalog

### Root & Infrastructure Files

#### `index.html`
- **Extension**: `.html` (HyperText Markup Language)
- **Controlled Section**: Global application host document
- **Responsibilities**: Prefetches Google Fonts (Poppins), sets District 3011 metadata, injects favicon, defines `#root` mount point.
- **Dependencies**: Google Fonts Poppins (`weights 300, 400, 500, 600, 700`), `/src/main.jsx`.
- **Connections**: Entry point for Vite bundler.

#### `vite.config.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Build engine and local dev server
- **Responsibilities**: Configures `@vitejs/plugin-react`, sets development server port (`5173`), configures bundle chunk limits.
- **Dependencies**: `vite`, `@vitejs/plugin-react`.

#### `firebase.json`
- **Extension**: `.json` (JavaScript Object Notation)
- **Controlled Section**: Firebase CLI Hosting, Firestore & Storage deployment
- **Responsibilities**: Defines Single-Page Application (SPA) rewrite rules to `/index.html`, declares security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`), maps rules files.

#### `firestore.rules`
- **Extension**: `.rules` (Firebase Security Rules)
- **Controlled Section**: Cloud Firestore Database Security
- **Responsibilities**: Enforces strict Role-Based Access Control (RBAC). Restricts users to modify only their profile, prevents role tampering, ensures employers only alter their own jobs, protects candidate applications from unauthorized viewing.

#### `storage.rules`
- **Extension**: `.rules` (Firebase Storage Security)
- **Controlled Section**: Cloud Storage Bucket Access
- **Responsibilities**: Limits file upload size to 5 MB, restricts MIME types to PDF and Word documents, enforces user ownership over `resumes/{candidateUid}/*` paths.

#### `firestore.indexes.json`
- **Extension**: `.json` (JavaScript Object Notation)
- **Controlled Section**: Cloud Firestore Query Indexing
- **Responsibilities**: Defines composite index structures for jobs sorting (`status` + `createdAt`) and candidate application pipelines (`employerUid` + `createdAt`).

---

### Core Entry & Configuration (`src/`)

#### `src/main.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: React root bootstrap
- **Responsibilities**: Binds React 18 `createRoot` to `#root`, wraps application inside `BrowserRouter`, `AuthProvider`, and `ToastProvider`.
- **Connections**: Loads `src/styles/globals.css`, mounts `App.jsx`.

#### `src/App.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Global Application Routing & Layout Switcher
- **Responsibilities**: Configures public routes, authentication routes, and role-protected subtrees (`/employer/*` and `/job-finder/*`).
- **Dependencies**: `react-router-dom`, `ProtectedRoute`.

---

### Global Styling (`src/styles/`)

#### `src/styles/variables.css`
- **Extension**: `.css` (Cascading Style Sheets)
- **Controlled Section**: Design Tokens & Brand System
- **Responsibilities**: Declares District 3011 palette (`--primary-dark-blue: #086288`, `--secondary-blue: #4D8DBA`, `--light-blue: #97D7FF`, `--accent-cyan: #46FEFC`), shadows, border radii, font weights.

#### `src/styles/animations.css`
- **Extension**: `.css` (Cascading Style Sheets)
- **Controlled Section**: Visual Transitions & Keyframes
- **Responsibilities**: Implements the exact **24-second continuous Rotary Wheel rotation** (`animation: rotaryWheelSpin 24s linear infinite`), the vertical staggered About curtain reveal, and logo transitions. Contains `prefers-reduced-motion` accessibility overrides.

#### `src/styles/globals.css`
- **Extension**: `.css` (Cascading Style Sheets)
- **Controlled Section**: Global HTML Element Resets & Reusable Utility Classes
- **Responsibilities**: Buttons (`btn-primary`, `btn-outline`, `btn-accent`), form controls, accessible focus rings, and surface cards.

#### `src/styles/responsive.css`
- **Extension**: `.css` (Cascading Style Sheets)
- **Controlled Section**: Breakpoints & Media Queries
- **Responsibilities**: Grid restructuring for Desktop, Tablet (1024px), and Mobile (768px, 480px).

---

### Components (`src/components/`)

#### `src/components/RotaryWheel/RotaryWheel.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Rotary International Branding
- **Responsibilities**: Renders `rotary_wheel.png` with centered transform origin and 24s smooth spin.
- **Connections**: Displayed in Navbar, Footer, AuthPopup, About, and Loader.

#### `src/components/LogoTransition/LogoTransition.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Route Transition Visual Feedback
- **Responsibilities**: Centers `rotaract3011.png` on major navigation transitions for ~550ms with a gentle scale-up effect.

#### `src/components/Navbar/Navbar.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Top Sticky Header
- **Responsibilities**: Branding, navigation links (About, Jobs, Contact), external link to `rotaract3011.org`, role-aware dashboard links, mobile toggle drawer.

#### `src/components/Footer/Footer.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Bottom Global Footer
- **Responsibilities**: Features mandatory quote *"start with rotaract & good things happen"*, copyright notice, and pill button linking to `rotaract3011.org`.

#### `src/components/AuthPopup/AuthPopup.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Automatic Initial Visit Authentication Prompt
- **Responsibilities**: Floats on unauthenticated initial load. Displays "Sign In as Employer", "Sign In as Job Finder", "Register", and dismiss controls.

#### `src/components/ProtectedRoute/ProtectedRoute.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Client-side Navigation Guard
- **Responsibilities**: Validates user authentication and verifies role membership (`employer` vs `jobFinder`), displaying an unauthorized notice or redirecting to login.

#### `src/components/JobCard/JobCard.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Job Listings and Search Views
- **Responsibilities**: Formats job title, company name, stipend, deadline, tags, openings, external website, and application triggers.

#### `src/components/ApplicationCard/ApplicationCard.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Application Dashboards (Candidate & Employer)
- **Responsibilities**: Renders candidate details, resume view links, status pills, employer status management dropdown, candidate withdraw button.

#### `src/components/FormField/FormField.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Form Inputs Across Application
- **Responsibilities**: Standardizes inputs, selects, textareas, error messaging, required indicators, and password show/hide eye toggles.

#### `src/components/Modal/Modal.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Dialog Overlays
- **Responsibilities**: Accessible backdrop, Esc keyboard listener, focus lock, title bar, and close icon.

#### `src/components/Toast/Toast.jsx`
- **Extension**: `.jsx` (JavaScript XML)
- **Controlled Section**: Notification Dispatcher
- **Responsibilities**: ToastProvider and useToast hook emitting non-blocking alerts (success, error, warning, info) with auto-dismissal.

---

### Services & Business Logic (`src/services/` & `src/firebase/`)

#### `src/firebase/config.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Firebase SDK Client Initialization
- **Responsibilities**: Initializes Firebase App, Auth, Firestore, and Storage using environment variables. Includes safe offline dev fallback.

#### `src/services/authService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: User Identity Management
- **Responsibilities**: Manages registration of employers and applicants, validates complex passwords, synchronizes role records, and signs out users.

#### `src/services/jobService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Job Postings Lifecycle
- **Responsibilities**: Generates `JOB-XXXXXXXX` IDs, saves job documents to Firestore, dispatches background sync to Employer Google Sheet, sends confirmation emails, computes 8-hour recency.

#### `src/services/applicationService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Candidate Applications Pipeline
- **Responsibilities**: Prevents duplicate applications to the same job, generates `APP-XXXXXXXX` IDs, updates job applicant counts, triggers Job Finder Google Sheet sync, provides CSV export.

#### `src/services/profileService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Employer & Candidate Profile Management
- **Responsibilities**: Updates education records, validates LinkedIn and portfolio URLs, manages resume upload and deletion (up to 4 resumes).

#### `src/services/spreadsheetService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Google Sheets Integration
- **Responsibilities**: Dispatches structured, sanitized HTTP POST payloads to Google Apps Script Web App for both the Employer and Candidate Google Sheets.

#### `src/services/emailService.js`
- **Extension**: `.js` (JavaScript)
- **Controlled Section**: Free Email Communications
- **Responsibilities**: Coordinates job posting and application submission email confirmations via Google Apps Script MailApp or EmailJS.
