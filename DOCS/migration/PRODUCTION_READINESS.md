# Production Readiness

**Phase:** 5 — CMS integration and validation
**Assessment date:** 2026-12-10
**Verdict:** **Not ready for deployment or live seeding.** Code checks pass, but the Mpy Firebase project/database, administrator account, rules execution, owner assets and external service credentials are not verified.

## 1. Readiness matrix

| Area | Status | Result |
|---|---|---|
| TypeScript | ✅ Pass | `npm run lint` (`tsc --noEmit`) |
| Production build | ✅ Pass | `npm run build`; existing large-chunk and mixed static/dynamic import warnings remain |
| Automated tests | ✅ Pass | `npm run test`: 6 focused tests passed, including unauthenticated Cloudinary admin-route rejection |
| Responsive smoke | ✅ Pass, limited | Eight mapped views at desktop/tablet/mobile; no horizontal overflow after tablet fix; empty CMS data only |
| Content verification | ✅ Reviewed | `mpyContent.ts` reconciled with S1–S3; Hope Givers stays M2E-attributed; four proposals remain unpublished and anonymous |
| CMS seed | ✅ Offline plan only | 16 planned creates, 0 updates, 4 drafts, 8 collections; existing-document skip count unknown |
| Firebase target | ⛔ Blocked | No authorized Mpy project/database or Firebase Admin credentials; local browser config reports `demo-mpy`, which is not an approved seed target |
| Firestore / Storage rules | ⚠️ Written, unverified | Platform/status/admin restrictions added; not deployed and no emulator/rules tests executed |
| Administrator workflow | ⚠️ Not verified | No authorized admin login, emulator, or live CMS session |
| Contact email | ⚠️ Code tested, delivery unverified | Zod validation, rate limiting, persistence status and failure handling tested without live Firebase/Resend |
| Cloudinary | ⛔ Blocked | No authorized owner account/configuration; scoped code changes not live-tested |
| Owner assets and legal | ⛔ Blocked | Portrait, logo, signature, CV, contact details, domain and completed legal pages are outstanding |
| Deployment | ❌ Not performed | No deploy or external-account operation was attempted |

## 2. Firebase target safety

The previous named database ID was removed from `firebase.json`; no `.firebaserc` selects a Firebase project. The project ID and database for Mpy must be supplied and confirmed by the owner before deployment or any live database inspection.

`npm run seed:content -- --plan` is offline. `--dry-run` and `--confirm` require a separate explicit `FIREBASE_PROJECT_ID` and Firebase Admin credentials; the public `VITE_FIREBASE_PROJECT_ID` is rejected as a seed target. The known previous-owner database ID is rejected. No live seed or read was performed.

### Firebase Admin environment

| Variable | Purpose | Required |
|---|---|---|
| `FIREBASE_PROJECT_ID` | Explicit confirmed Mpy project for seed inspection/write | Yes |
| `FIREBASE_DATABASE_ID` | Confirmed Firestore database ID; omit for `(default)` | If named |
| `GOOGLE_APPLICATION_CREDENTIALS` or `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase Admin authentication | Yes for live seed |
| `VITE_FIREBASE_*` | Browser Firebase configuration only | Yes for deployed client |

Never commit service-account credentials or use the previous owner’s Firebase project/database.

### Firebase setup still required

1. Owner confirms the Mpy Firebase project and whether it uses the default or a named Firestore database.
2. Set the project ID and credentials in a trusted environment outside source control.
3. Validate `firestore.rules` and `storage.rules` with the Firebase emulator and an administrator/non-administrator matrix.
4. Confirm the administrator account's Firestore user record has `role: admin`.
5. Run the read-only seed dry-run and review its target and counts with the owner.
6. Only after explicit authorization, run `--confirm`, then exercise CMS save/reload and publication controls in staging.
7. Deploy rules and application only after independent target confirmation and staging approval.

## 3. CMS, content and access control

- Public articles, projects, services and publications require their exact published/active status and Mpy `platformId`; detail routes apply the same checks.
- Public content is sourced from Firestore; CMS-managed project, article and event data has no local fallback that can bypass unpublishing.
- Private CMS collections and media are admin-only. Contact messages are persisted through the rate-limited, validated server API rather than anonymous Firestore writes.
- CV metadata uses `settings/portfolio-mpy-nangkere-bertrand-cv`.
- New Cloudinary uploads use a platform-specific path; server-side delete/rename checks also require Mpy media metadata.
- Unverified expertise, education, registration, affiliations, skill/language claims, publications, statistics, social links and contact details remain unpublished or empty.

The changes have passed type-check/build and focused unit/API tests, but rules behavior, authenticated administrator operations, and cross-platform Firestore behavior still require emulator or staging tests.

## 4. Contact and external services

The contact API validates with Zod, applies a server-side five-per-ten-minute per-instance limit, checks the Mpy platform, persists with Firebase Admin, and sends email only when Resend is configured. The UI distinguishes an accepted message from a failed email notification. Contact content is not logged. The in-memory limiter is not a globally distributed limit across serverless instances.

Still required:

- Firebase Admin access for message persistence.
- Owner-approved `RESEND_API_KEY`, verified `RESEND_FROM`, and `CONTACT_EMAIL`.
- Authorized end-to-end send test. Email delivery must not be claimed until this succeeds.
- Owner-authorized Cloudinary account, upload preset, API key and secret. New uploads are platform-folder scoped; destructive operations are guarded but not tested against an external account.

## 5. Build and automated verification performed

| Command/check | Result |
|---|---|
| `npm run test` | ✅ 6 passed: platform/publication guards, seed planning/idempotency and invalid records, contact failure handling, API platform rejection and rate limiting, unauthenticated admin-route denial |
| `npm run lint` | ✅ `tsc --noEmit` passed |
| `npm run build` | ✅ Production build passed; existing chunk-size and mixed static/dynamic import warnings |
| `npm run seed:content -- --plan` | ✅ Offline only; 16 create candidates, 0 updates, 4 drafts, 8 collections; skip count unknown |
| Browser responsive smoke | ✅ Eight mapped Stitch views at 1440×900, 768×1024, 390×844; no horizontal overflow after fix; Firebase content remained unavailable |
| Firebase rules/emulator | ⚠️ Not run; Firebase CLI/emulator tooling unavailable |
| Live Firestore seed or read | ❌ Not run |
| Administrator workflow | ⚠️ Not run against authenticated account |
| Resend/Cloudinary live integration | ❌ Not run |
| Deployment | ❌ Not performed |

## 6. Owner-supplied blockers

- Confirmed Mpy Firebase project ID/database and authorized Firebase Admin credentials.
- Authorized admin account and successful staging authentication.
- Resend recipient/sender/domain and permission for a delivery test.
- Cloudinary account, preset and owner authorization.
- Portrait, logo, signature, CV, contact details and social URLs.
- Domain choice, legal/privacy content, and media/client usage permissions.

**Next step:** obtain the owner-confirmed Mpy Firebase project/database and staging credentials. Then validate the Firestore/Storage rules in an emulator, run the read-only seed dry-run, and test the complete admin publication lifecycle in staging before any live seed or deployment.
