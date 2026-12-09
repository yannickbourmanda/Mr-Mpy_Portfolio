# Production Readiness

**Phase:** 4
**Date:** 2026-12-10
**Verdict:** **Technically ready to deploy once credentials and owner assets exist. Not ready to publish as a complete biography.**

No deployment was performed. No live Firebase, Cloudinary or Resend account was modified.

---

## 1. Status matrix

| Area | Status | Notes |
|------|--------|-------|
| Source code | ✅ Ready | React 19 + TypeScript + Vite, no type errors |
| Production build | ✅ Ready | `vite build` succeeds (~3.0 MB JS, 769 KB gzip) |
| Routes | ✅ Ready | 9 public routes, admin unchanged |
| CMS reads | ✅ Ready | Platform-scoped |
| CMS writes | ✅ Ready | Admin now writes `platformId` for timeline/skills/languages/socials/CV |
| Legacy data isolation | ✅ Fixed in Phase 4 | Shared collections now filtered by `platformId` |
| Security rules | ⚠️ Written, not deployed | `firestore.rules`, `storage.rules` |
| Firebase project | ❌ Not configured | No credentials |
| `firebase.json` database id | ❌ Still points to old project | `ai-studio-fc468da0-…` |
| Cloudinary | ❌ Not configured | Preset + keys missing |
| Resend | ❌ Not configured | Domain + keys missing |
| Contact API | ⚠️ Code ready | Requires Resend env vars |
| Verified content | 🟡 Partial | 7 statements cleared; biography remains sparse |
| Owner assets | ❌ Missing | Portrait, logo, signature, CV |
| Domain / DNS | ❌ Not chosen | |
| Legal pages | ❌ Placeholder links | Mentions légales / Confidentialité point to `#` |
| Analytics | ⚠️ Optional | `VITE_GA_MEASUREMENT_ID` placeholder |
| Tests | ⚠️ No test suite | `npm run lint` is `tsc --noEmit`; no unit/e2e tests |
| Deployment | ❌ Not performed | |

---

## 2. Environment variables

### Public (bundled by Vite — never put secrets here)

| Variable | Purpose | Required |
|----------|---------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase web config | Yes |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth | Yes |
| `VITE_FIREBASE_PROJECT_ID` | Firestore project | Yes |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage | Yes |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web config | Yes |
| `VITE_FIREBASE_APP_ID` | Firebase web config | Yes |
| `VITE_FIREBASE_MEASUREMENT_ID` | Analytics (optional) | No |
| `VITE_FIREBASE_DATABASE_ID` | Named Firestore database | If not `(default)` |
| `VITE_CLOUDINARY_CLOUD_NAME` | Uploads | Yes |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned preset | Yes |
| `VITE_GA_MEASUREMENT_ID` | GA4 | No |

### Server-only (never expose to the browser)

| Variable | Purpose | Required |
|----------|---------|----------|
| `APP_URL` | Public origin, CORS and canonical URLs | Yes |
| `ALLOWED_ORIGINS` | Extra CORS origins | No |
| `PLATFORM_ID` | Default platform for server routes | Yes (`portfolio-mpy-nangkere-bertrand`) |
| `RESEND_API_KEY` | Contact email | Yes |
| `RESEND_FROM` | Verified sender | Yes |
| `CONTACT_EMAIL` | Recipient | Yes |
| `SOCIAL_WEBHOOK_SECRET` | Protects `/api/webhooks/social` | Yes |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Server-side delete/rename | Yes |
| `GEMINI_API_KEY` | Only if AI features are enabled | No |
| Firebase Admin credentials | `api/firebase-admin.ts` | Yes |

> `.env.example` already documents these. Keep secret values out of git.

---

## 3. Firebase setup checklist

1. Create (or confirm ownership of) the Firebase project for Mpy.
2. Enable **Authentication → Email/Password** and create the owner admin user.
3. Create **Firestore** in production mode.
4. Deploy rules: `firebase deploy --only firestore:rules,storage`.
5. **Fix `firebase.json`:** replace the legacy database id with the new one, or remove the `database` key to use `(default)`.
6. Set `VITE_FIREBASE_DATABASE_ID` to match.
7. Create the `homepage`, `about`, `contact_page` and `settings` documents under id `portfolio-mpy-nangkere-bertrand`.
8. Import `DOCS/migration/cms-seed/verified-facts.json` (see `CMS_CONTENT_MIGRATION.md`).
9. Confirm the public site shows no `portfolio-narcisse` content in a logged-out browser.
10. Smoke-test admin login, content creation, CV upload and contact submission.

---

## 4. Cloudinary checklist

1. Create the account/cloud for Mpy.
2. Create an **unsigned upload preset** `portfolio_upload` restricted to images + PDF, max 10 MB, forced folder.
3. Set `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
4. Verify `/api/cloudinary/delete` and `/api/cloudinary/rename-folder` with an authenticated admin token.
5. Upload the owner portrait/logo/CV and confirm the UI renders them.
6. Confirm the fallback placeholders disappear only when real assets exist.

Security note: the browser upload preset is inherently public. Restrict formats, size and folder in the Cloudinary console; do not enable destructive operations through the preset.

---

## 5. Resend checklist

1. Create the Resend account and verify the sending domain (SPF/DKIM/DMARC).
2. Set `RESEND_API_KEY`, `RESEND_FROM` (e.g. `Portfolio <contact@domain>`), `CONTACT_EMAIL`.
3. Send a real test through `/contact`.
4. Confirm the UI shows success only when the API returns 200; otherwise it keeps the warning toast.

---

## 6. Hosting and DNS

- The Express app is designed for Vercel (static CDN + serverless API) with a Vite dev fallback.
- Steps: connect the repository, set env vars for Production/Preview, build with `npm run build`, route `/api/*` to the serverless function, then attach the domain.
- Choose the canonical host (`https://` + `www` redirect), update `APP_URL`, and re-test CORS.
- Add the domain to Firebase Auth authorised domains.
- Verify `robots.txt` and `sitemap.xml` before indexing.

---

## 7. Security posture (carried from Phase 2)

| Control | State |
|---------|-------|
| Admin session persistence | Session only |
| Firestore rules | Role-based, deny-by-default (pending deploy) |
| Storage rules | Restricted (pending deploy) |
| Destructive API routes | Require Firebase ID token |
| Contact endpoint | Zod validation + rate limit + HTML escaping |
| CORS | Allow-list from `ALLOWED_ORIGINS` / `APP_URL` |
| Anti-spam | Honeypot + 3 s timing + 60 s client rate limit + server rate limit |
| Secrets | Server-only, documented in `.env.example` |

Residual risks:
- Unsigned Cloudinary preset (mitigated by console restrictions).
- No automated security tests.
- Firestore rules are not deployed yet.

---

## 8. Verification performed in Phase 4

| Check | Result |
|-------|--------|
| `npm run lint` (`tsc --noEmit`) | ✅ Pass |
| `npm run build` (`vite build`) | ✅ Pass (chunk-size warning only) |
| Route definitions reviewed | ✅ 9 public routes, no duplicates |
| Legacy query audit | ✅ Found and fixed 6 unscoped reads |
| Stock-image default audit | ✅ Removed Unsplash fallback in admin projects |
| Responsive review | ⚠️ Code-level only; no browser viewport testing |
| Console/runtime check | ⚠️ Not performed against a live backend |
| CMS end-to-end | ⚠️ Not performed (no credentials) |

---

## 9. Blockers

### Technical
1. No Firebase project/credentials.
2. `firebase.json` still references the previous database id.
3. Firestore/Storage rules not deployed.
4. No Cloudinary and no Resend configuration.
5. No automated test suite.

### Content
1. Biography limited to seven verified statements.
2. No verified expertise list, skills, languages, publications or metrics.
3. No contact details, social URLs or domain.
4. No portrait, logo, signature or CV.
5. ONIC-T, ONAPE, MeeGoPad and education claims remain unverified.

### Legal
1. Mentions légales and Confidentialité are placeholders.
2. Image rights and client authorisations are not documented.
3. Cookie/analytics consent is not implemented (GA4 is optional).

---

## 10. Go / No-Go

| Decision | Condition |
|----------|-----------|
| **Deploy to preview** | ✅ Possible now, with placeholder content and no live integrations |
| **Deploy to production** | ⛔ Wait for Firebase, Cloudinary, Resend, domain and owner authorisation |
| **Announce as complete portfolio** | ⛔ Wait for verified biography, assets and contact details |

Recommended next step: stand up a staging deployment with empty CMS collections to validate layout, empty states and responsive behaviour, then import the verified seed and connect integrations one at a time.

---

## 11. Post-deploy smoke test

1. `/` renders the hero and hides statistics when empty.
2. `/a-propos` shows the portrait placeholder and empty states.
3. `/services` shows the expertise empty state.
4. `/portfolio` shows the empty state or the seeded Hope Givers project.
5. `/blog` shows the empty state.
6. `/contact` submits and the email arrives.
7. Admin login, create a timeline entry, confirm it appears only on this platform.
8. Upload a CV, confirm the button appears and the PDF opens.
9. Log out, confirm no admin route is reachable.
10. Check the browser console for errors and the network tab for 4xx/5xx.
