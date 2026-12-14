# REXTECH.BLOGGING — Interactive 3D Futuristic Blogging Platform

Founded by **MR. Rounak Karmakar** (`IG: _____________rex__________`), **REXTECH.BLOGGING** is a full-stack, interactive 3D space-station blogging platform built with React, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Three Fiber / Three.js, and Firebase.

---

## Core Architecture

- **Interactive 3D Space Hangar (`src/components/three/`)**:
  - **Futuristic AI Robot (`RX-09`)**: Articulated humanoid robot with mouse-reactive gaze, glowing visor, reactor spin, walk/gesture animations, and turntable rotation (`Activate Robot`, `Stop Robot`, `Rotate Robot`, `Robot Information`).
  - **Futuristic Spacecraft (`Valkyrie VII`)**: Multi-stage spacecraft with plasma engine plumes, banking controls, and animated orbital launch sequence (`Launch Simulation`, `Engine ON/OFF`, `Rotate 360°`, `Change Camera View`, `Reset Position`).
  - **Orbital Space Station**: Rotating centrifuge modules, articulated solar arrays, beacons, space debris field, and Earth horizon backdrop.
  - **3D Object Explorer (`/3d-universe`)**: Switch between all 3D models with orbit/zoom, transform drag handles, angle presets, and telemetry inspector.
- **Cinematic Transitions**: `AnimatePresence` + `PageTransition` sliding depth transitions across 15+ routes.
- **Google Authentication & Creator Onboarding**: Real Firebase Google Sign-In (`signInWithPopup`) with dedicated creator onboarding collecting full name, age, educational stream, status, area of interest, and bio.
- **My Creator Space (`/dashboard`, `/create`, `/edit/:id`)**: Rich-text HTML editor (DOMPurify sanitized) with cover/gallery uploads to Firebase Storage, live preview, drafts, and publishing.
- **Community & Admin**: Likes, bookmarks, nested comments, author follows, notifications, article reporting, and Admin Dashboard (`/admin`).

---

## Local Hosting

### Development Server
```bash
npm install
npm run dev
```
Runs locally on **port 3000** (`http://localhost:3000`).

### Local Production Preview
```bash
npm run build
npm run preview
```
Serves the optimized `dist/` production bundle locally on `http://localhost:3000`.

---

## Firebase Setup & Configuration

The project reads Firebase configuration from `firebase-applet-config.json`:

1. **Authentication**:
   - In the Firebase Console (`Authentication → Sign-in method`), ensure **Google** provider is enabled.
   - Add your local and cloud domains (e.g., `localhost`, your AI Studio Cloud Run domain, and `gen-lang-client-0409721722.web.app`) under **Authorized domains**.
2. **Cloud Firestore**:
   - Database ID is configured in `firebase-applet-config.json` (`firestoreDatabaseId`).
   - Deploy the security rules from `firestore.rules`:
     ```bash
     npx eslint firestore.rules
     npx firebase deploy --only firestore:rules
     ```
   - **Composite Indexes**: When querying `articles` (`status == 'published'` ordered by `createdAt desc`) or `comments` (`articleId` ordered by `createdAt asc`) or `notifications` (`recipientId` ordered by `createdAt desc`), click the index creation URL logged in the browser console if prompted, or add composite indexes in the Firebase Console.
3. **Firebase Storage**:
   - Enable Firebase Storage in the Firebase Console (`Storage → Get started`) so creators can upload article cover photos, gallery images, and custom avatars.
   - Restrict Storage writes in Storage Rules to authenticated users (`request.auth != null`) under `/rextech/{folder}/{userId}/{allPaths=**}` with `request.auth.uid == userId`.
4. **Admin Access & Starter Dispatches**:
   - Verified admin email (`rounakkarmakae@gmail.com`) or documents in `/admins/{uid}` unlock `/admin`.
   - Inside **Admin Dashboard**, click **Sync Starter Dispatches** to store the curated editorial showcase articles in Firestore so readers can like, bookmark, and comment on them.

---

## Free Cloud Hosting & Public URLs (No AI Studio in URL)

Because AI Studio's built-in preview always uses an `ais-*.run.app` domain, use either of the free options below to publish with your own clean URL:

### Option 1: Free Permanent Cloud Hosting (Firebase Hosting)
`firebase.json` and `.firebaserc` are preconfigured for project `gen-lang-client-0409721722` (free Spark tier, zero `ais-` in the URL):
```bash
npx firebase login
npm run deploy:cloud
```
Your site goes live at **`https://gen-lang-client-0409721722.web.app`** (and you can link your own custom domain for free inside **Firebase Console → Hosting → Add custom domain**).

### Option 2: Publish Free Directly From Local Hosting (Cloudflare Quick Tunnel)
If you want to host the site on your own computer for free and share a public HTTPS link (for iOS, Android, or desktop visitors):
1. Start local production hosting on port 3000:
   ```bash
   npm run build
   npm run preview
   ```
2. In a second terminal, open a free tunnel (no account needed):
   ```bash
   npx cloudflared tunnel --url http://localhost:3000
   ```
3. Remember to add the generated `*.trycloudflare.com` (or `*.web.app` / `localhost`) domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on that URL.

---

## Production Verification

```bash
npm run build
npm run lint
```
Built assets are output to `dist/`.
