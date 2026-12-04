# FOLDER_STRUCTURE — CAREER BRIDGE

## Architectural Directory Layout & Standards
**Career Bridge — An Initiative by Rotaract District 3011**

This document details the architectural boundaries, folder responsibilities, and segregation of concerns across the project repository.

---

## 1. Directory Tree Visualization

```text
career_bridge/
│
├── public/                       # Static publicly-served assets (favicon, robots, manifests)
│   └── static-assets/
│
├── src/                          # Primary application source root
│   │
│   ├── assets/                   # Static media (Rotaract logo, Rotary wheel PNGs)
│   │
│   ├── components/               # Modular reusable UI widgets
│   │   ├── Navbar/               # Top header, branding, navigation links
│   │   ├── Footer/               # Rotaract headline, copyright, pill link
│   │   ├── RotaryWheel/          # 24s rotating wheel branding component
│   │   ├── LogoTransition/       # Route transition visual overlay
│   │   ├── AuthPopup/            # First-visit floating modal
│   │   ├── ProtectedRoute/       # Role-based route guard component
│   │   ├── JobCard/              # Standardized opportunity card
│   │   ├── ApplicationCard/      # Candidate application display card
│   │   ├── FormField/            # Form input, textarea, password toggle
│   │   ├── Modal/                # Accessible overlay modal shell
│   │   ├── Loader/               # Accessible branded loading indicator
│   │   └── Toast/                # Global notification context & alerts
│   │
│   ├── pages/                    # Route-level page components
│   │   ├── Home/                 # Landing page & 8-hour recent openings
│   │   ├── About/                # District 3011 narrative & curtain reveal
│   │   ├── Contact/              # Inquiry submission & district contacts
│   │   ├── Jobs/                 # Directory, search, filter, pagination
│   │   ├── Auth/                 # Login, Register, Forgot Password
│   │   ├── Employer/             # Dashboard, Post Job, My Jobs, Applications
│   │   ├── Applicant/            # Dashboard, Profile, Resumes, Applications
│   │   └── Error/                # 404 Not Found & error states
│   │
│   ├── layouts/                  # Structural page shells
│   │   ├── PublicLayout.jsx      # Header + Outlet + Footer + AuthPopup
│   │   ├── DashboardLayout.jsx   # Header + Sidebar Nav + Outlet + Footer
│   │   └── AuthLayout.jsx        # Centered auth container shell
│   │
│   ├── firebase/                 # Firebase SDK client initialization & rules
│   │   ├── config.js             # Firebase App initialization & fallback
│   │   ├── auth.js               # Firebase Authentication wrappers
│   │   ├── firestore.js          # Firestore CRUD & collection helpers
│   │   └── storage.js            # Firebase Storage resume upload/deletion
│   │
│   ├── services/                 # Pure application business logic
│   │   ├── authService.js        # Registration, login, password reset
│   │   ├── jobService.js         # Job creation, listing, 8-hour window
│   │   ├── applicationService.js # Application submission & CSV export
│   │   ├── profileService.js     # User profiles & resume operations
│   │   ├── spreadsheetService.js # Google Apps Script sync connector
│   │   └── emailService.js       # Free-tier confirmation email dispatcher
│   │
│   ├── hooks/                    # Reusable React state & data hooks
│   │   ├── useAuth.js            # Session & authentication state hook
│   │   ├── useJobs.js            # Job querying, filtering & pagination
│   │   └── useApplications.js    # Applications pipeline hook
│   │
│   ├── context/                  # Global React contexts
│   │   └── AuthContext.jsx       # Global user session & role provider
│   │
│   ├── utils/                    # Pure utility helper functions
│   │   ├── constants.js          # URLs, Sheet IDs, Regex patterns, limits
│   │   ├── validators.js         # Input, email, phone, password checks
│   │   ├── security.js           # XSS sanitizer, ID generator (JOB/APP)
│   │   └── formatters.js         # Date formatting, deadline checks
│   │
│   ├── styles/                   # Global CSS architecture
│   │   ├── variables.css         # Brand colors, typography, shadows
│   │   ├── animations.css        # 24s Rotary wheel, curtain, transitions
│   │   ├── globals.css           # Base HTML element styles, button classes
│   │   └── responsive.css        # Media queries & utility layout helpers
│   │
│   ├── App.jsx                   # Central route declaration tree
│   └── main.jsx                  # Application bootstrap entry
│
├── .env.example                  # Environment variable reference template
├── .gitignore                    # Git exclusion rules
├── firebase.json                 # Firebase Hosting, Firestore, Storage config
├── firestore.rules               # Strict Firestore security rules (RBAC)
├── storage.rules                 # Strict Storage security rules
├── firestore.indexes.json        # Composite query index definitions
├── package.json                  # NPM dependencies & build scripts
├── vite.config.js                # Vite build and dev configuration
│
└── Documentation (*.md)          # Required project technical specifications
```

---

## 2. Layer Responsibilities & Strict Boundaries

### What Belongs in Each Directory:

1. **`src/components/`**:
   - **Belongs**: Pure UI visual elements, layout wrappers, modals, inputs, and notification visualizers.
   - **Does NOT Belong**: Direct Firebase SDK queries or backend network logic (use `services/` instead).

2. **`src/pages/`**:
   - **Belongs**: Route endpoints rendered by React Router. Composes components and connects them to hooks and service calls.
   - **Does NOT Belong**: Low-level DOM utilities or raw CSS animations.

3. **`src/services/`**:
   - **Belongs**: Business logic, data transformation, validation orchestration, external API connectors (Sheets, EmailJS, Apps Script).
   - **Does NOT Belong**: React JSX, UI state, hooks, or visual layout code.

4. **`src/firebase/`**:
   - **Belongs**: Direct Firebase Web SDK initialization, client auth listeners, Firestore document drivers, and Storage byte uploaders.
   - **Does NOT Belong**: UI components or private service account credentials.

5. **`src/styles/`**:
   - **Belongs**: CSS custom properties, global resets, responsive media queries, and keyframe animations.
   - **Does NOT Belong**: Hardcoded inline styles that bypass the design system tokens.

6. **Root (`./`)**:
   - **Belongs**: Tooling configuration (`vite.config.js`, `package.json`), deployment metadata (`firebase.json`), security rules (`firestore.rules`, `storage.rules`), and architectural markdown documentation.
   - **Does NOT Belong**: Application UI code, media files, or untracked temporary build outputs (`dist/`, `node_modules/`).
