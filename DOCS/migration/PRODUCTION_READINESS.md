# Production Readiness

**Status:** Not ready for staging or production. This repository change removes the application's Firebase Cloud Storage dependency and moves media writes to authenticated, signed Cloudinary uploads. No live Firebase or Cloudinary account was accessed.

## Architecture

- Firebase Authentication remains email/password. Public administrator registration is disabled.
- Firebase Admin verifies ID tokens and reads administrator roles from Firestore.
- The browser and Admin SDK use Firestore's default `(default)` database only.
- Firestore continues to store CMS content and Cloudinary asset metadata. Firestore security rules still isolate `portfolio-mpy-nangkere-bertrand`.
- Cloudinary is the only application-managed media provider. The Express API signs uploads, verifies Cloudinary's signed response, fetches provider-side asset metadata, then persists metadata through the Admin SDK.
- Firebase Cloud Storage, its rules, deployment configuration, and emulator are no longer required.
- Resend and the existing Express contact API remain unchanged.

## Media access and safety

- Only a verified Firebase administrator can request a signed Cloudinary upload, complete an upload, rename folders, delete media, or request a restricted download.
- The API chooses the Mpy platform ID, media folder prefix, Cloudinary resource type, access type, file policy, and Firestore owner UID. It does not trust a submitted role or platform ID.
- Images use Cloudinary `image`; video files use `video`; documents use `raw`.
- Public assets use Cloudinary `upload` delivery. Restricted documents use `authenticated` delivery and a five-minute, administrator-only download URL.
- Extension, declared MIME type, requested size, provider-side resource type/format/byte count, public ID, response signature, and delivery URL are checked before Firestore metadata is written.
- Media metadata includes Cloudinary asset/public IDs, URL, resource type, format, bytes, MIME type, folder, platform, access status, owner UID, and server-side creation time.
- Deletion looks up server-side metadata, checks CMS references, uses the stored resource/delivery type, and refuses referenced assets. CMS delete flows no longer erase or delete shared media. CV replacement saves the new CV before attempting guarded cleanup of the old asset.
- Direct signed browser uploads cannot inspect file bytes before transfer. Cloudinary validates its supported image/video formats; for raw documents, the server allowlists extension/MIME and checks Cloudinary's returned format and byte count. If stronger document content sniffing is required, use a separately approved server-proxy/inspection service.
- Direct public Cloudinary `upload` assets are publicly accessible by URL. Never mark confidential documents public; use restricted delivery.

## Firebase Spark assumptions and quotas

The application selects only the default Firestore database and uses Firebase Authentication email/password. It does not require Cloud Functions, Firebase Storage, phone authentication, or Identity Platform.

Documented default Firestore no-cost quotas:

| Resource | Allowance |
|---|---:|
| Stored data | 1 GiB |
| Reads | 50,000 per day |
| Writes | 20,000 per day |
| Deletes | 20,000 per day |
| Outbound transfer | 10 GiB per month |

Quotas and plan terms can change; confirm current Firebase pricing and the project's Spark eligibility with the owner before staging.

Cloudinary's Free plan currently describes 25 monthly credits shared across storage, bandwidth, and transformations. No account-specific entitlements were tested; recheck current terms and expected usage with the owner.

## Environment and credentials

See [Environment Variable Matrix](./ENVIRONMENT_VARIABLE_MATRIX.md) and [Developer Infrastructure Setup](./DEVELOPER_INFRASTRUCTURE_SETUP.md).

Required owner-supplied runtime configuration includes:

- Firebase client config and confirmed `FIREBASE_PROJECT_ID`.
- Firebase Admin credentials from `FIREBASE_SERVICE_ACCOUNT_JSON` or trusted-host Application Default Credentials.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` (server-side; no unsigned preset).
- `RESEND_API_KEY`, `RESEND_FROM`, and `CONTACT_EMAIL` for authorized email delivery.
- Owner-approved `APP_URL`, `ALLOWED_ORIGINS`, legal content, domain, and media assets.

No secrets belong in `VITE_` variables, Firestore, source control, or client responses. The Cloudinary API key is returned only as the public upload identifier; the API secret remains server-side.

## Verification status

| Check | Result |
|---|---|
| Signed Cloudinary route tests | 8 focused tests passed using mocked Firestore and mocked Cloudinary operations; no live provider integration |
| Unit/API suite | 16 tests passed, including content, platform, contact, health, and Cloudinary cases |
| TypeScript | `npm run lint` passed |
| Firestore emulator rules | `npm run test:rules` passed 4 rules tests; Firestore emulator only |
| Production build | `npm run build` passed; existing chunk-size, mixed-import, and dependency annotation warnings remain |
| `npm audit` | 0 vulnerabilities |
| `npm ls --depth=0` | Passed |
| API health check | HTTP 200 from the local unit-test server; no external service was contacted |
| Cloudinary account and Free-plan entitlements | Not tested; owner authorization required |
| Resend delivery | Not tested; owner authorization required |
| Live Firebase/admin workflow and deployment | Not performed |

The Firebase client package and Firebase Admin SDK may still include Google/Firebase Storage packages transitively. Application source no longer imports or initializes Firebase Storage; the Auth/Firestore/Admin SDKs remain required.

## Remaining release blockers

- Owner-confirmed Firebase project, default database, administrator, and staging credentials.
- Authorized Cloudinary account and confirmation that signed image, video, raw, and authenticated delivery are enabled for its plan.
- Authorized Resend sender/recipient and a staging email delivery test.
- Owner-provided portrait, logo, CV, social/contact data, approved project media, domain, and legal/privacy content.
- Authorized responsive staging, administrator workflow, Cloudinary plan/account, and Resend delivery results.

Do not run live uploads, deletion, Firebase operations, deployment, DNS changes, or account changes without explicit authorization.

**Next step:** request owner-approved staging credentials for an end-to-end Cloudinary and CMS workflow test.
