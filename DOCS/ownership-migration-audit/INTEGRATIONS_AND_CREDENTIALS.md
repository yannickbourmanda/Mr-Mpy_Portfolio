# Integrations and Credentials

> Historical pre-migration inventory, not the current configuration. Consult the current [Firebase runbook](../migration/FIREBASE_INTEGRATION_RUNBOOK.md), [external-services runbook](../migration/EXTERNAL_SERVICES_RUNBOOK.md), and [production readiness report](../migration/PRODUCTION_READINESS.md) before acting.

No actual secret values are reproduced here.

## Environment variable table

| Variable | Service | Referenced in | Required | Purpose |
|---|---|---|---|---|
| `GEMINI_API_KEY` | Google Gemini | `.env.example` only | Conditional | Reserved in template; no application usage found |
| `APP_URL` | Application | `.env.example` only | Conditional | Reserved host URL |
| `RESEND_API_KEY` | Resend | `api/index.ts` | Required for email | Initializes Resend server client |
| `CONTACT_EMAIL` | Email recipient | `api/index.ts` | Required for delivery | Overrides recipient |
| `SOCIAL_WEBHOOK_SECRET` | Social webhook | `api/index.ts` | Strongly required | Bearer-token protection |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics | `.env.example` only | Optional | Template variable; runtime uses CMS `googleAnalyticsId` |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary | `src/services/cloudinary.ts`, `src/api-cloudinary.ts` | Required for upload/delete/rename | Cloud name |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary | `src/services/cloudinary.ts` | Required in practice | Unsigned upload preset; defaults to `portfolio_upload` |
| `CLOUDINARY_API_KEY` | Cloudinary | `src/api-cloudinary.ts` | Required for server delete/rename | Admin API key |
| `CLOUDINARY_API_SECRET` | Cloudinary | `src/api-cloudinary.ts` | Required for server delete/rename | Admin API secret |
| `VITE_FIREBASE_API_KEY` | Firebase | `src/config/firebase.ts` | Required | Client API key/configuration |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase | `src/config/firebase.ts` | Required | Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase | `src/config/firebase.ts` | Required | Firebase project |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase | `src/config/firebase.ts` | Required | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase | `src/config/firebase.ts` | Required | Cloud Messaging sender |
| `VITE_FIREBASE_APP_ID` | Firebase | `src/config/firebase.ts` | Required | Firebase web app ID |
| `VITE_FIREBASE_MEASUREMENT_ID` | Firebase | `src/config/firebase.ts` | Optional | Firebase measurement config |
| `VITE_FIREBASE_DATABASE_ID` | Firebase | `src/config/firebase.ts` | Optional | Named Firestore database |
| `DISABLE_HMR` | Vite | `vite.config.ts` | Optional | Development server behavior |
| `NODE_ENV` | Runtime | `api/index.ts` | Runtime-managed | Chooses local/Vercel server behavior |

## Firebase

- Public Firebase web configuration belongs in client code but should point to the new owner's project for independence.
- The source contains no actual environment file in the inspected workspace; only `.env.example` is present.
- `firebase.json` contains a database identifier.
- Separate Firebase project: **recommended** if old-owner data, administrators, billing, analytics, storage, or domains must not remain shared.
- Existing CMS collections can be migrated or re-seeded, but this audit did not inspect live data.

## Cloudinary

- Browser uploads use an unsigned preset.
- Upload supports Cloudinary `auto/upload`, making images, videos, and documents available depending on preset restrictions.
- Upload metadata is saved to Firestore `media`.
- Server delete and folder rename routes use API key/secret.
- Separate Cloudinary account/subaccount: **recommended** for independent ownership and billing unless an intentionally shared account is explicitly retained.
- Account/preset ownership and current restrictions cannot be verified without credentials.

## Resend

- Contact email is sent only by the Express API.
- Sender is hardcoded to `onboarding@resend.dev`.
- Recipient defaults to `yannick.detougou@aun.edu.ng`.
- Resend API key, domain verification, and recipient must belong to or be approved by the new owner.
- The source also stores a contact email in Firestore and may use the CMS field, but server fallback remains hardcoded.

## Google Analytics

- Runtime GA uses `settings/{platformId}.googleAnalyticsId` and `ReactGA.initialize`.
- `.env.example` has a separate `VITE_GA_MEASUREMENT_ID`, but no source usage was found for that template variable.
- Analytics property ownership must be reviewed.

## Security observations

- Firestore rules are not role-aware.
- Storage rules allow authenticated writes broadly.
- Social webhook is unauthenticated if the secret is absent.
- Contact and webhook payloads need server validation.
- Cloudinary API secret is used only in server routes.
- Admin setup route can remain accessible publicly, creating a new pending/admin account depending on existing users.
- No secret values were found in the source files inspected; `.env.example` contains placeholders only.
- Git history cannot be scanned because no `.git` metadata exists in the downloaded workspace. The previous owner, deployment platform, or repository copy must perform a complete history-secret scan before migration.
