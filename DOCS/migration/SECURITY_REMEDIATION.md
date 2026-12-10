# Security Remediation Report

> Historical Phase 2 report. Firebase Storage rules and deployment guidance described below were removed by the later Cloudinary-only media migration. Do not follow its Storage deployment or rollback commands; see the current [Firebase runbook](./FIREBASE_INTEGRATION_RUNBOOK.md) and [production readiness report](./PRODUCTION_READINESS.md).

**Phase:** 2 — Fix critical security issues  
**Recorded:** 2026-12-09  
**Branch:** `migration/mpy-nangkere-bertrand`  
**Scope:** application source only; no live Firebase project, Cloudinary account or Resend account was accessed.

---

## 1. Summary

| # | Issue | Severity | Status |
|---|---|---|---|
| 1 | Public first-user administrator promotion in the setup page | Critical | Fixed |
| 2 | Hardcoded previous-owner email automatically promoted to admin | Critical | Fixed |
| 3 | Firestore rules allowed unrestricted read and write | Critical | Fixed in source |
| 4 | Storage rules allowed any authenticated user to write any file | High | Hardened in source |
| 5 | Social webhook authentication bypassed when the secret was unset | Critical | Fixed (fails closed) |
| 6 | Cloudinary delete/rename routes had no authentication | Critical | Fixed |
| 7 | Contact form reported success even when the email failed | High | Fixed |
| 8 | No request validation or rate limiting on the API | High | Fixed |
| 9 | Helmet content security policy disabled | Medium | Fixed in production |
| 10 | Hardcoded contact recipient and unverified sender | High | Removed; environment-driven |
| 11 | Arbitrary client error payload logged | Low | Fixed |
| 12 | `/api/projects/:platformId` was a stub | Medium | Implemented |
| 13 | Unrestricted CORS (`cors()`) | Medium | Restricted |

The fixes are committed in source. **They are not active in production until the rules are deployed and the environment variables are configured.** Nothing in this report claims that a live Firebase, Cloudinary or Resend account has been secured.

---

## 2. Change register

### 2.1 Administrator bootstrap and roles

**Files:** `src/hooks/useAuth.ts`, `src/components/admin/Setup.tsx`, `src/components/admin/Login.tsx`

Previous behaviour:

- `useAuth` promoted the first user in the `users` collection to `admin`.
- `useAuth` also promoted the hardcoded address `yannick.detougou@aun.edu.ng` to `admin` regardless of the collection state.
- `/admin/setup` was public and assigned `admin` to the first account created.

New behaviour:

- `useAuth` never writes a user document and never assigns a role. A signed-in account without a `users/{uid}` document is treated as `pending_admin` in memory and receives no CMS access.
- `/admin/setup` is now a static notice. Public self-registration is disabled; the route is kept so old links do not 404.
- The login page no longer advertises self-registration.

**Consequence:** an administrator must now be created deliberately. This is intentional and documented in section 5.

### 2.2 Firestore rules

**File:** `firestore.rules`

Replaced `allow read, write: if true` with an explicit model:

- Public read, administrator write for `homepage`, `about`, `contact_page`, `settings`, `social_links`, `services`, `publications`, `projects`, `articles`, `timeline`, `skills`, `languages`, `categories`, `media`.
- `users/{uid}`: a signed-in user may read only their own document; only administrators may create or modify profiles. This blocks self-assigned roles.
- `contact_messages`: anyone may create a message with a strict field allowlist, type checks and size limits; only administrators may read, update or delete.
- `activities`: administrator only.
- Any collection not listed is denied by default.

Administrator detection uses `users/{uid}.role == 'admin'` with an `exists()` guard so a missing profile is denied rather than throwing.

### 2.3 Storage rules

**File:** `storage.rules`

- Public read retained (media is public by design).
- Write now requires authentication, a file under 10 MB and an image or PDF content type.
- Delete requires authentication.

**Known limitation:** Storage rules cannot check the Firestore role without a fixed database path, so any authenticated Firebase user could still write an allowed file type. Since Cloudinary is the working upload path and Firebase Storage is not used by the client, this is a defence-in-depth limit rather than an active exposure. A future step is to use custom claims (`request.auth.token.admin`) so Storage can require an administrator claim.

### 2.4 Social webhook

**File:** `api/index.ts`

- If `SOCIAL_WEBHOOK_SECRET` is missing, the endpoint now returns `503 Webhook not configured` instead of running unauthenticated.
- The bearer token is compared with `crypto.timingSafeEqual`.
- The body is validated with Zod; the default `yannick-portfolio` platform id was removed.
- Article HTML is escaped before storage.

### 2.5 Cloudinary destructive routes

**Files:** `api/firebase-admin.ts` (new), `src/api-cloudinary.ts`, `src/services/cloudinary.ts`

- Added a `requireAdmin` middleware that verifies a Firebase ID token with the Admin SDK and requires `users/{uid}.role === 'admin'`.
- Applied it to the whole Cloudinary router.
- Validates `publicId` and folder names before calling Cloudinary.
- Returns generic errors instead of upstream messages.
- The browser client now sends `Authorization: Bearer <idToken>` on delete and folder rename.

**Consequence:** these routes now fail closed when Admin SDK credentials are absent. That is correct; they were previously usable by anyone.

### 2.6 Contact form

**Files:** `api/index.ts`, `src/pages/Contact.tsx`

API:

- Zod schema: required email and message, length limits, typed fields.
- Requires `CONTACT_EMAIL` and `RESEND_FROM`; the hardcoded recipient and `onboarding@resend.dev` sender were removed.
- Escapes all interpolated HTML.
- Checks the Resend `error` result and returns `502` when delivery fails.
- Rate limited to 5 requests per 10 minutes per IP.

Client:

- Removed the payload `console.log`.
- Reads `response.ok`; only reports success when the API delivered the email.
- If the message was saved but the email failed, shows a warning: “Message enregistré. La notification email n’a pas pu être envoyée.”
- Resets the form via a captured element reference, not the async event object.

### 2.7 API hardening

**File:** `api/index.ts`

- `express.json({ limit: "100kb" })`.
- Explicit CORS: same host plus `ALLOWED_ORIGINS`/`APP_URL`; cross-origin requests are rejected otherwise.
- In-memory rate limiting for `log-error` (30/min), webhook (60/min), contact (5/10 min) and projects (60/min).
- `/api/log-error` extracts only `message`, `stack` and `url`, each truncated, instead of logging the raw body.
- `app.set("trust proxy", 1)` so Vercel client IPs are used.
- `x-powered-by` disabled.
- Production CSP enables `default-src 'self'`, restricts scripts, styles, fonts, images, connections and workers to the providers actually used (Firebase, Cloudinary, Unsplash, Google Fonts, Google Analytics, unpkg PDF worker).
- Errors no longer return raw upstream messages.
- `/api/projects/:platformId` now reads Firestore through the Admin SDK, validates the platform id, limits results to 100 and filters obvious drafts.

### 2.8 Environment template

**File:** `.env.example`

- Removed the previous owner's email.
- Documented `RESEND_FROM`, `CONTACT_EMAIL`, `SOCIAL_WEBHOOK_SECRET` as required for their features.
- Added `PLATFORM_ID` and `ALLOWED_ORIGINS`.

---

## 3. Verification performed

| Check | Result |
|---|---|
| `npm run lint` (`tsc --noEmit`) | Pass |
| `npm run build` (Vite production build) | Pass |
| Server module loads (`NODE_ENV=production`, dynamic import of `api/index.ts`) | Pass (`API MODULE OK`) |
| Previous-owner email in `api/` and `src/` | No matches |
| Unauthenticated admin promotion logic | Removed |

Not verified:

- Deployed Firestore/Storage rules (no Firebase CLI or credentials).
- Real Resend delivery (no API key or verified sender).
- Real Cloudinary delete/rename with an authenticated token (no Cloudinary account).
- Live CSP behaviour on the production domain (no deployment).

---

## 4. Remaining risks and honest limitations

1. **Rate limiting is per serverless instance.** Vercel may run several instances, so the limits are approximate. A shared store (Redis/Upstash) is the durable solution.
2. **Firestore public read includes drafts.** `projects` and `articles` are publicly readable so existing queries keep working. If drafts must be private, add a `status == "published"` constraint to both the rules and the public queries in the same change.
3. **Storage writes are authenticated but not admin-only.** See section 2.3.
4. **No automated tests.** There is still no test suite; verification is type-check, build and module load.
5. **The Firebase database id in `firebase.json` is still the previous project's.** It must be replaced with Mpy's project id when the Firebase project is created or transferred.
6. **Live rules are not updated.** Until `firebase deploy --only firestore:rules,storage` (or the console equivalent) is run against the correct project, the live database still has the old open rules.
7. **No Mpy admin account exists yet.** See section 5.

---

## 5. Required deployment steps (owner)

These are operational steps, not something this workspace can perform without credentials.

### 5.1 Create the first administrator

Public signup is disabled. Create the first admin with either the Firebase console or the Admin SDK.

Firebase console:

1. Authentication → Users → Add user (email + password).
2. Firestore → `users` → create document with the Auth UID as the document id.
3. Set `role: "admin"`, `email`, `firstName`, `lastName`.
4. Sign in at `/admin/login`.

Admin SDK equivalent:

```js
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const app = initializeApp({ credential: cert("./service-account.json") });
const user = await getAuth(app).createUser({
  email: "ADMIN_EMAIL",
  password: "STRONG_PASSWORD",
});

await getFirestore(app, "DATABASE_ID").doc(`users/${user.uid}`).set({
  email: "ADMIN_EMAIL",
  role: "admin",
  firstName: "Mpy",
  lastName: "Nangkere Bertrand",
  createdAt: new Date().toISOString(),
});
```

Never commit the service account file.

### 5.2 Deploy the rules

```bash
firebase use <mpy-project-id>
firebase deploy --only firestore:rules,storage
```

If the rules are applied to a named database, confirm the database id in `firebase.json` first.

### 5.3 Configure environment variables

Set at minimum:

```text
RESEND_API_KEY=...
RESEND_FROM="Portfolio <contact@approved-domain>"
CONTACT_EMAIL=...
SOCIAL_WEBHOOK_SECRET=<long random value>
PLATFORM_ID=<platform id>
ALLOWED_ORIGINS=https://approved-domain
APP_URL=https://approved-domain
```

Do not reuse the previous owner's Resend key, Cloudinary account or domain.

### 5.4 Verify after deployment

1. `GET /api/health` returns `200`.
2. Contact form without Resend configured returns a warning, not a success message.
3. `POST /api/webhooks/social` without a bearer token returns `401`; with no secret configured returns `503`.
4. A non-admin authenticated user cannot write a CMS collection.
5. A signed-in user cannot change their own `role` in `users/{uid}`.
6. Cloudinary delete without a token returns `401`.

---

## 6. Rollback

Phase 2 is isolated in its own commit.

```powershell
git log --oneline -3
git revert <phase-2-commit>
```

To roll back only the rules:

```powershell
git checkout HEAD~1 -- firestore.rules storage.rules
```

The pre-migration snapshot and baseline commit remain the ultimate fallback described in `PRE_MIGRATION_BACKUP_REPORT.md`.
