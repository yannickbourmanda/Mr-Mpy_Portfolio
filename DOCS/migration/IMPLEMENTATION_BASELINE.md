# Implementation Baseline — Mpy Nangkere Bertrand Portfolio Migration

**Phase:** 0 — Protect and prepare  
**Recorded:** 2026-12-09  
**Repository:** `C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio`  
**Migration branch:** `migration/mpy-nangkere-bertrand`  
**Baseline commit:** `fdc47ceece81415bd2d3f2711a47a5c5cc84a92a` (branch `master`)  
**Baseline scope:** 146 files, 27.83 MB, no `node_modules`, no `.env`, no live credentials.

---

## 1. Purpose

This document records the exact state of the application before any migration change. It is the reference point for every later phase and the rollback anchor if the migration must be reversed.

The existing application is the foundation. The migration must preserve its React/Vite/Firebase/Express architecture, CMS, public routes, admin routes, navy-and-gold visual identity, animations and working integrations while replacing the previous owner's identity and content.

---

## 2. Repository state at baseline

### 2.1 Version control

| Item | Finding |
|---|---|
| `.git` directory before Phase 0 | **Absent.** The workspace was not a Git repository. |
| Uncommitted work before Phase 0 | None identifiable because no history existed. |
| Action taken | Initialised a local Git repository, committed the untouched snapshot, and created the migration branch. |
| Baseline commit | `fdc47ce` — `chore: baseline snapshot before Mpy ownership migration (Phase 0)` |
| Baseline branch | `master` |
| Migration branch | `migration/mpy-nangkere-bertrand` (created from `fdc47ce`) |
| Working tree after baseline commit | Clean |

Because the original repository had no Git metadata, this local history is a new safety history, not the previous owner's original history. It does not overwrite or claim to reproduce any remote history owned by the previous owner.

### 2.2 Dependency and build state

| Item | Finding |
|---|---|
| `node_modules` | Absent |
| Installed dependencies | None |
| `package-lock.json` | Present (458,191 bytes) |
| Node.js | `v26.13.0` |
| npm | `11.20.0` |
| Build verified in Phase 0 | **No.** Dependencies are not installed. The earlier audit also could not build because of `ECONNRESET`. |
| Type-check verified in Phase 0 | **No** for the same reason. |
| Automated tests | None configured. `package.json` has no `test` script. |

### 2.3 Environment and credentials

Only `.env.example` exists. No `.env`, `.env.local`, service-account JSON, Firebase CLI config, Google Cloud ADC file or Cloudinary/Resend credential was found.

Configured environment variables in the current process (names checked, values not printed):

| Variable | Status |
|---|---|
| `VITE_FIREBASE_API_KEY` | Not set |
| `VITE_FIREBASE_AUTH_DOMAIN` | Not set |
| `VITE_FIREBASE_PROJECT_ID` | Not set |
| `VITE_FIREBASE_STORAGE_BUCKET` | Not set |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Not set |
| `VITE_FIREBASE_APP_ID` | Not set |
| `VITE_FIREBASE_MEASUREMENT_ID` | Not set |
| `VITE_FIREBASE_DATABASE_ID` | Not set |
| `VITE_CLOUDINARY_CLOUD_NAME` | Not set |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Not set |
| `CLOUDINARY_API_KEY` | Not set |
| `CLOUDINARY_API_SECRET` | Not set |
| `RESEND_API_KEY` | Not set |
| `CONTACT_EMAIL` | Not set |
| `SOCIAL_WEBHOOK_SECRET` | Not set |
| `APP_URL` | Not set |
| `GEMINI_API_KEY` | Not set |
| `VITE_GA_MEASUREMENT_ID` | Not set |

Consequences:

- The application cannot connect to a real Firebase project from this workspace as-is.
- Live Firestore content, Firebase Auth users, Storage objects, Cloudinary media and Resend delivery cannot be inspected or exported from this workspace.
- Any later claim that Firebase, Cloudinary, Resend or Analytics is configured would be false unless the corresponding external account is actually created and verified.

---

## 3. Stack inventory

| Layer | Implementation | Version / evidence |
|---|---|---|
| UI | React | `^19.0.1` |
| Language | TypeScript | `~5.8.2` |
| Build | Vite | `^6.2.3` |
| Styling | Tailwind CSS | `^4.1.14` via `@tailwindcss/vite` |
| Routing | React Router | `^7.18.0` |
| Animation | Motion | `^12.23.24` |
| Icons | Lucide React | `^0.546.0` |
| UI primitives | shadcn-style components + Base UI | `components/ui/`, `@base-ui/react` |
| Auth | Firebase Authentication | `firebase ^12.15.0` |
| Database | Cloud Firestore | `firebase ^12.15.0`, `firebase-admin ^14.0.0` |
| Storage client | Firebase Storage | Initialised, not the verified upload path |
| Media uploads | Cloudinary | `src/services/cloudinary.ts`, `src/api-cloudinary.ts` |
| Email | Resend | `api/index.ts`, `resend ^6.14.0` |
| Server | Express | `^4.21.2` |
| Analytics | Google Analytics 4 | `react-ga4 ^3.0.1`, CMS `googleAnalyticsId` |
| Charts | Recharts | `^3.8.1` |
| PDF | react-pdf / pdfjs-dist | `^10.4.1` / `^3.11.174` |
| Deployment | Vercel SPA + serverless API | `vercel.json` |

The stack matches the non-negotiable constraints in the directive. No framework migration is required or permitted.

---

## 4. Application map

### 4.1 Public routes

| Route | Component | Data source |
|---|---|---|
| `/` | `src/pages/Home.tsx` | `homepage/{platformId}`, `services`, `projects` |
| `/a-propos` | `src/pages/About.tsx` | `about/{platformId}`, `settings/cv`, `timeline`, `skills`, `languages` |
| `/portfolio` | `src/pages/Portfolio.tsx` | `projects` filtered by `platformId`, plus three hardcoded fallback templates |
| `/portfolio/:id` | `src/pages/ProjectDetail.tsx` | `projects/{id}`, plus three hardcoded fallback templates |
| `/blog` | `src/pages/Blog.tsx` | `articles` filtered by `platformId`, plus `defaultArticles` |
| `/blog/:id` | `src/pages/ArticleDetail.tsx` | `articles/{id}`, plus two hardcoded fallback articles |
| `/services` | `src/pages/Services.tsx` | `services` and `publications` filtered by `platformId` |
| `/publications/:id` | `src/pages/PublicationDetail.tsx` | `publications/{id}` |
| `/contact` | `src/pages/Contact.tsx` | `contact_page/{platformId}`, `settings/{platformId}`, `social_links`; writes `contact_messages`; calls `/api/contact` |

### 4.2 Admin routes

| Route | Component | Protection |
|---|---|---|
| `/admin/login` | `src/components/admin/Login.tsx` | Public login form |
| `/admin/setup` | `src/components/admin/Setup.tsx` | **Public account creation. First user becomes admin.** |
| `/admin` | `src/components/admin/Dashboard.tsx` | `ProtectedLayout` + `users/{uid}.role === 'admin'` |
| `/admin/home` | `src/components/admin/HomeContent.tsx` | Same |
| `/admin/about` | `src/components/admin/About.tsx` | Same |
| `/admin/services` | `src/components/admin/ServicesManager.tsx` | Same |
| `/admin/publications` | `src/components/admin/PublicationsManager.tsx` | Same |
| `/admin/portfolio` | `src/components/admin/Portfolio.tsx` | Same |
| `/admin/blog` | `src/components/admin/Blog.tsx` | Same |
| `/admin/contact-page` | `src/components/admin/ContactManager.tsx` | Same |
| `/admin/footer` | `src/components/admin/FooterManager.tsx` | Same |
| `/admin/media` | `src/components/admin/MediaLibrary.tsx` | Same |
| `/admin/messages` | `src/components/admin/Messages.tsx` | Same |
| `/admin/settings` | `src/components/admin/Settings.tsx` | Same |
| `/admin/activities` | `src/components/admin/ActivitiesTracker.tsx` | Same |
| `/admin/users` | `src/components/admin/UsersManager.tsx` | Same |

The client-side guard is **not** a security boundary. Firestore rules are the actual boundary and are currently unrestricted.

### 4.3 Firestore collections referenced by source

- `homepage/{platformId}`
- `settings/{platformId}`
- `settings/cv`
- `about/{platformId}`
- `contact_page/{platformId}`
- `social_links`
- `projects`
- `articles`
- `services`
- `publications`
- `timeline`
- `skills`
- `languages`
- `categories`
- `media`
- `contact_messages`
- `users/{uid}`
- `activities`

Platform filter at baseline: `portfolio-narcisse` (`src/config/platform.ts`).

### 4.4 Backend endpoints

| Method | Path | Status / issue |
|---|---|---|
| `GET` | `/api/health` | Implemented |
| `POST` | `/api/log-error` | Implemented; logs arbitrary client payload |
| `POST` | `/api/webhooks/social` | Implemented; authentication is bypassed when `SOCIAL_WEBHOOK_SECRET` is unset |
| `POST` | `/api/contact` | Implemented; no schema validation, no rate limiter, hardcoded previous-owner recipient fallback, success/failure not surfaced correctly by the client |
| `GET` | `/api/projects/:platformId` | Explicitly unimplemented |
| Cloudinary routes | `/api/cloudinary/*` | Delete and folder rename; credential-dependent |

### 4.5 Deployment

- `vercel.json` rewrites `/api/*` to `api/index.ts` and all other paths to `index.html`.
- Local development runs Express through `tsx api/index.ts`, and Vite middleware is loaded only when `NODE_ENV !== 'production'`.
- No Render configuration file was found in the repository. The Render part of the "Vercel / Render architecture" therefore cannot be verified from source.

---

## 5. Current identity and content posture

The public application still belongs to the previous owner:

- Site title: `Bandjim Narbe Narcisse Nasser`
- Platform ID: `portfolio-narcisse`
- Brand mark: `BN2 SMART`
- External brand link: `https://bn2smart.com`
- SEO canonical fallback: `https://bnnnasser.com`
- Contact recipient fallback: `yannick.detougou@aun.edu.ng`
- CV filename: `CV_Narcisse_Nasser_Bandjim.pdf`
- Hardcoded administrator promotion: `yannick.detougou@aun.edu.ng`
- Demo articles and projects about BN2 SMART and the previous owner
- Previous-owner portrait/corporate images in `src/assets/images/`

The full register is in `PRE_MIGRATION_BACKUP_REPORT.md`.

---

## 6. Comparison with the completed audit

The repository is consistent with the audit's description of the application. No source-code fix appears to have been applied after the audit.

| Audit finding | Baseline verification |
|---|---|
| No `.git` metadata | Confirmed before Phase 0; local repository created in Phase 0 |
| No `.env` in workspace | Confirmed |
| No `node_modules` | Confirmed |
| Firestore rules allow unrestricted read/write | Confirmed (`firestore.rules`) |
| Storage rules allow public read and authenticated write | Confirmed (`storage.rules`) |
| Public first-user admin promotion | Confirmed (`src/components/admin/Setup.tsx`) |
| Hardcoded previous-owner admin email | Confirmed (`src/hooks/useAuth.ts:37`) |
| Social webhook optional secret | Confirmed (`api/index.ts:39-43`) |
| Helmet CSP disabled | Confirmed (`api/index.ts:13-15`) |
| Contact endpoint lacks validation/rate limiting | Confirmed |
| Contact client reports success despite email failure | Confirmed (`src/pages/Contact.tsx:109-126`) |
| `/api/projects/:platformId` unimplemented | Confirmed (`api/index.ts:108-111`) |
| Previous-owner identity hardcoded in multiple files | Confirmed; see backup report |
| No automated tests | Confirmed |
| Build not verified because dependencies unavailable | Confirmed; still unavailable |

Differences from the audited snapshot:

1. `DOCS/ownership-migration-audit/` now contains the completed audit reports.
2. `DOCS/Design/stitch_bertrand_executive_portfolio/` now contains the Stitch export: 16 `code.html` screens (desktop and mobile for eight page concepts), a design-system markdown file, and one M2E École Polytechnique banner image (`screen.png`).
3. `DOCS/Design/` also contains three pre-existing screenshots: `Template.png`, `Admin.png`, and `Untitled (2).png`. These are previous-owner design references, not Mpy content.
4. No source file was found to have been materially changed relative to the audit descriptions.

---

## 7. Known blockers for later phases

These are recorded now so that later reports do not overstate progress.

| Blocker | Consequence |
|---|---|
| No live Firebase credentials or service account | Cannot export live Firestore/Auth/Storage content or verify deployed rules. |
| No Cloudinary credentials | Cannot export previous media or verify upload preset restrictions. |
| No Resend credentials or verified sender domain | Cannot verify email delivery or configure a sender for Mpy. |
| No Mpy portrait, logo, signature, CV, project images or publication files | Media-dependent pages must remain unpublished/empty until assets are supplied. |
| No approved Mpy email, phone, location, domain or social URLs | Contact and SEO identity cannot be completed without inventing data. |
| No verified career/education/project evidence supplied | Biographical claims cannot be published yet. |
| No dependencies installed | Build/type-check/test verification is still pending. |

---

## 8. Rollback path

### 8.1 Source rollback

```powershell
cd C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio
git checkout master
# or, to discard all migration work:
git reset --hard fdc47ce
```

### 8.2 Full snapshot rollback

Restore the private snapshot outside the repository:

```text
C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration\
C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration.zip
```

The snapshot includes all 146 baseline files and a SHA-256 manifest. It is deliberately stored outside the application directory so it cannot be deployed or served.

### 8.3 External data rollback

Not available yet. Live Firestore/Storage/Cloudinary data was not exported because no credentials exist in this workspace. A recoverable external backup must be produced by the account owner before any production content is deleted or overwritten.

---

## 9. Phase 0 checklist

- [x] Inspect repository structure and source.
- [x] Compare current repository with the completed audit.
- [x] Check Git status; discovered no repository, then initialised one.
- [x] Create a dedicated migration branch.
- [x] Create a private full-project backup and SHA-256 manifest.
- [x] Record previous-owner identity references, content fallbacks, images, settings and social/contact locations.
- [x] Locate Stitch export files and screenshots.
- [x] Confirm which environment variables are configured (none; names only checked).
- [x] Identify audit-to-repository differences.
- [x] Produce `IMPLEMENTATION_BASELINE.md`, `PRE_MIGRATION_BACKUP_REPORT.md`, `STITCH_DESIGN_COMPARISON.md`.
- [ ] Export live Firestore content and configuration — **blocked: no credentials**.
- [ ] Verify production build — **blocked: dependencies not installed**.

---

## 10. Baseline decision

The repository is a valid, unchanged foundation for the migration. Application source code has not been modified in Phase 0. The next permitted source changes are the small, documented Phase 1 visual improvements that preserve the navy-and-gold identity, followed by security remediation and identity replacement in their approved phases.
