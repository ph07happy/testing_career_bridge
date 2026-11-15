# DEPLOYMENT — CAREER BRIDGE

## Production Deployment Playbook
**Career Bridge — An Initiative by Rotaract District 3011**

This guide provides end-to-end instructions for deploying Career Bridge to **Firebase Hosting** on the **Firebase Spark (100% Free)** tier.

---

## 1. Prerequisites Checklist

Ensure the following tools are available on your machine:
- **Node.js**: v18.0.0 or higher (v26.13.0 verified)
- **NPM**: v9.0.0 or higher (v11.20.0 verified)
- **Git**: v2.40.0 or higher (v2.56.0 verified)
- **Firebase CLI**: v12.0.0 or higher (v15.36.0 verified)

Install or update Firebase CLI globally if needed:
```bash
npm install -g firebase-tools
```

---

## 2. Firebase Cloud Project Setup

### Step 1: Create Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and name it `career-bridge-3011` (or your chosen project ID).
3. Disable Google Analytics (optional, keeps setup simpler and 100% free), then click **Create Project**.
4. Remain on the **Spark Plan (Free $0/month)**. Do not activate Blaze billing.

### Step 2: Enable Firebase Authentication
1. In the left navigation, navigate to **Build** > **Authentication**.
2. Click **Get Started**.
3. Under **Sign-in method**, enable **Email/Password**:
   - Turn **Email/Password** to **Enabled**.
   - Keep Email link (passwordless) disabled.
4. Click **Save**.

### Step 3: Enable Cloud Firestore Database
1. In the left navigation, navigate to **Build** > **Firestore Database**.
2. Click **Create database**.
3. Choose a database location closest to your users (e.g., `asia-south1` for Delhi/NCR/India).
4. Select **Start in production mode** (our repository includes strict production rules).
5. Click **Enable**.

### Step 4: Enable Firebase Storage
1. In the left navigation, navigate to **Build** > **Storage**.
2. Click **Get Started**.
3. Select **Start in production mode**.
4. Choose the same storage region as Firestore (`asia-south1`).
5. Click **Done**.

### Step 5: Register Web Application
1. In Project Settings (gear icon in top left), scroll to **Your apps**.
2. Click the **Web** icon (`</>`).
3. Enter app nickname: `Career Bridge Web`.
4. Check **Also set up Firebase Hosting for this app**.
5. Click **Register app**.
6. Copy the `firebaseConfig` object values.

---

## 3. Environment Configuration

1. In the project root, create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
2. Populate `.env` with the web configuration values obtained from Step 5:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=career-bridge-3011.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=career-bridge-3011
   VITE_FIREBASE_STORAGE_BUCKET=career-bridge-3011.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
   VITE_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   VITE_FIREBASE_MEASUREMENT_ID=

   # Google Apps Script Web App URL from GOOGLE_SHEETS_SETUP.md
   VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfycbx.../exec
   ```

---

## 4. Local Build & Verification

Compile the production bundle and verify error-free execution:
```bash
npm run build
```

This compiles optimized assets into the `dist/` folder:
- Minified single-page JavaScript bundles
- Gzipped CSS stylesheets
- Optimized static image assets

Test the production build locally:
```bash
npm run preview
```
Visit `http://localhost:4173` to test navigation, modals, and responsive layouts.

---

## 5. Deploying to Firebase Hosting & Cloud Rules

Log in to Firebase CLI:
```bash
firebase login
```

Link your project directory to the Firebase project:
```bash
firebase use career-bridge-3011
```
*(Or run `firebase use --add` to select from your project list)*.

### Deploy All Subsystems (Hosting, Rules, Indexes, Storage)
```bash
firebase deploy
```

### Or Deploy Components Individually:
- Deploy only security rules:
  ```bash
  firebase deploy --only firestore:rules,storage
  ```
- Deploy query indexes:
  ```bash
  firebase deploy --only firestore:indexes
  ```
- Deploy web frontend:
  ```bash
  firebase deploy --only hosting
  ```

Once complete, the CLI will output your live URL:
```text
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/career-bridge-3011/overview
Hosting URL: https://career-bridge-3011.web.app
```

---

## 6. Custom Domain Configuration (Optional & Free)

Firebase Hosting provides free SSL certificates for custom domains:
1. In Firebase Console, go to **Hosting** > **Add custom domain**.
2. Enter your domain (e.g., `careerbridge.rotaract3011.org`).
3. Add the generated `A` records or `CNAME` records in your DNS management portal.
4. Firebase automatically provisions Let's Encrypt SSL within 1 to 24 hours.

---

## 7. Troubleshooting & Common Pitfalls

| Issue | Likely Cause | Solution |
|---|---|---|
| **Blank Page on Load** | SPA rewrite missing in hosting config | Ensure `firebase.json` has `rewrites: [{"source": "**", "destination": "/index.html"}]` |
| **Firestore Permission Denied** | Unauthenticated user or role mismatch | Verify user is signed in and role matches in `/users/{userId}` |
| **Storage Upload Blocked** | File size > 5MB or invalid extension | Ensure file is PDF or Word document under 5MB |
| **Google Sheets Not Syncing** | Apps Script Web App access restricted | Re-deploy Apps Script with "Who has access: Anyone" |
