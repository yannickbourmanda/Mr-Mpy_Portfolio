# Production Readiness

**Phase:** 5 — CMS integration and validation
**Assessment date:** 2026-12-10
**Verdict:** **Not ready for deployment or live seeding.** Code checks pass, but the Mpy Firebase project/database, administrator account, rules execution, owner assets and external service credentials are not verified.

## Phase 6 addendum — environment and release preparation

Phase 6 prepared Firebase Admin service-account configuration, added isolated Firestore/Storage rules tests, removed the assumed Cloudinary upload preset, replaced placeholder sitemap URLs with an empty sitemap until the owner confirms a domain, and configured browser security headers for Vercel static responses. Firebase, external-service, deployment, acceptance, and rollback steps are documented in the Phase 6 runbooks.

Runbooks: [Firebase Integration](./FIREBASE_INTEGRATION_RUNBOOK.md), [External Services](./EXTERNAL_SERVICES_RUNBOOK.md), [Deployment, Acceptance, and Rollback](./DEPLOYMENT_ACCEPTANCE_AND_ROLLBACK.md).

**Current verdict remains no-go.** This remediation updated vulnerable packages and reran unit tests, TypeScript check, production build, dependency audits, API health check, and Firestore/Storage rules tests. `npm audit` and `npm audit --omit=dev` now report zero findings. The build retains the existing chunk-size and mixed static/dynamic import warnings. The isolated API health check returned HTTP 200 without a Firebase or provider request. After the Firebase CLI's initial download failed with `Error: An unexpected error has occurred`, the official emulator JARs were fetched in byte ranges and verified against their published SHA-256 hashes. The `demo-mpy` emulators then started and all five rules tests passed. Emulator ports are 8180 and 9299; no unrelated process was stopped. No live Firebase request, external service operation, DNS change, seed, or deployment occurred.

The configured Storage rules look up `users/{uid}` in Firestore's `(default)` database. Treat the default database as the current implementation assumption, not an owner-confirmed production choice. A named Firestore database must not be used for a release until Storage authorization is explicitly updated and validated. The installed Firebase CLI also emits an engine warning because this environment uses Node 26 while its `superstatic` dependency lists Node 20, 22, and 24.

### Dependency security remediation

The initial production audit contained 46 findings: 19 moderate, 23 high, and 4 critical. The full audit contained 54 findings: 26 moderate, 24 high, and 4 critical. Affected package paths were reviewed. Critical findings included `cross-spawn` through unused `@google/genai`, `proxy-addr` through Express, `tar` through CLI tooling, and `websocket-driver` through the Firebase client SDK. The unused direct `@google/genai` and root `pdfjs-dist` dependencies were removed; `react-pdf` continues to provide its own PDF.js dependency. Build-only packages were moved to `devDependencies`, Firebase and rules-test dependencies were updated compatibly, and Firebase CLI was updated to 15.39.0. Scoped Firebase CLI overrides address remaining vulnerable transitive CLI packages (`@opentelemetry/core`, `glob`, `minimatch`, `tar`, and `uuid`). Safe `npm audit fix` updates also patched compatible direct and transitive dependencies; `npm audit fix --force` was not used.

Final validation on the updated lockfile: `npm audit` reports 0 vulnerabilities (0 moderate, 0 high, 0 critical); `npm audit --omit=dev` reports the same. `npm ls --depth=0` succeeds. See the Firebase runbook for emulator download and database compatibility status.

## 1. Readiness matrix

| Area | Status | Result |
|---|---|---|
| TypeScript | ✅ Pass | `npm run lint` (`tsc --noEmit`) |
| Production build | ✅ Pass | `npm run build`; existing large-chunk and mixed static/dynamic import warnings remain |
| Vercel static security headers | ⚠️ Configured, preview unverified | CSP and browser security headers are in `vercel.json`; Firebase login/media compatibility requires preview validation |
| Automated tests | ✅ Local suites pass | `npm run test:unit` passed 7 tests and `npm run test:rules` passed 5 Firestore/Storage rules tests against `demo-mpy` emulators |
| Production dependencies | ✅ Audit clear | `npm audit` and `npm audit --omit=dev` both report 0 findings after targeted upgrades and compatible fixes |
| Responsive smoke | ✅ Pass, limited | Eight mapped views at desktop/tablet/mobile; no horizontal overflow after tablet fix; empty CMS data only |
| Content verification | ✅ Reviewed | `mpyContent.ts` reconciled with S1–S3; Hope Givers stays M2E-attributed; four proposals remain unpublished and anonymous |
| CMS seed | ✅ Offline plan only | 16 planned creates, 0 updates, 4 drafts, 8 collections; existing-document skip count unknown |
| Firebase target | ⛔ Blocked | No authorized Mpy project/database or Firebase Admin credentials; local browser config reports `demo-mpy`, which is not an approved seed target |
| Firestore / Storage rules | ✅ Emulator verified | 5 isolated Firestore/Storage rules tests passed against `demo-mpy`; rules are not deployed |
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
| `npm run test:unit` | ✅ 7 passed: Firebase Admin configuration, content/platform/publication guards, seed validation/idempotency, contact failure handling, API platform rejection and rate limiting |
| `npm run test:rules` | ✅ 5 passed: singleton platform reads, published-vs-draft and foreign details, admin-only CMS/private records, publish/unpublish direct access, and Storage role/type limits |
| `npm run lint` | ✅ `tsc --noEmit` passed |
| `npm run build` | ✅ Production build passed; existing chunk-size and mixed static/dynamic import warnings |
| `npm audit` | ✅ 0 findings after remediation |
| `npm audit --omit=dev` | ✅ 0 production findings after remediation |
| `npm ls --depth=0` | ✅ Dependency tree is consistent |
| API `/api/health` | ✅ HTTP 200 using the app on an isolated local port; no Firebase/provider request |
| `npm run seed:content -- --plan` | ✅ Offline only; 16 create candidates, 0 updates, 4 drafts, 8 collections; skip count unknown |
| Browser responsive smoke | ✅ Eight mapped Stitch views at 1440×900, 768×1024, 390×844; no horizontal overflow after fix; Firebase content remained unavailable |
| Firebase rules/emulator | ✅ Passed | Firestore/Storage emulators started locally with `demo-mpy`; 5 tests passed, 0 failed. Official binaries were SHA-256 verified. No live Firebase operation was performed. |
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
