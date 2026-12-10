# Environment Variable Matrix

Use `.env.example` as the authoritative names-only template. Local secrets belong in ignored environment files; hosted secrets belong in the provider's encrypted secret store. Never commit credentials or expose server secrets through a `VITE_` variable.

| Variable | Scope | Required | Notes |
|---|---|---:|---|
| `VITE_FIREBASE_API_KEY` | Browser/build | Yes | Public Firebase client configuration |
| `VITE_FIREBASE_AUTH_DOMAIN` | Browser/build | Yes | Firebase Authentication |
| `VITE_FIREBASE_PROJECT_ID` | Browser/build | Yes | Must match the owner-approved Admin project |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Browser/build | Yes | Firebase client configuration |
| `VITE_FIREBASE_APP_ID` | Browser/build | Yes | Firebase client configuration |
| `VITE_FIREBASE_MEASUREMENT_ID` | Browser/build | No | Optional Analytics configuration |
| `FIREBASE_PROJECT_ID` | Server/runtime | Yes | Explicit owner-approved project |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Server/runtime secret | One credential source | Service-account JSON for trusted server routes |
| `GOOGLE_APPLICATION_CREDENTIALS` | Local trusted runtime | One credential source | File path for Application Default Credentials; file must not be committed |
| `CLOUDINARY_CLOUD_NAME` | Server/runtime | Yes for media | Cloudinary cloud identifier; returned as part of signed upload parameters |
| `CLOUDINARY_API_KEY` | Server/runtime | Yes for media | Public API identifier used by signed upload requests |
| `CLOUDINARY_API_SECRET` | Server/runtime secret | Yes for media | Server-only signing and asset operations |
| `RESEND_API_KEY` | Server/runtime secret | Yes for contact email | Provider API credential |
| `RESEND_FROM` | Server/runtime | Yes for contact email | Owner-verified sender |
| `CONTACT_EMAIL` | Server/runtime | Yes for contact email | Owner-approved recipient |
| `APP_URL` | Server/runtime | Deployment | Canonical hosted origin |
| `ALLOWED_ORIGINS` | Server/runtime | Optional | Exact comma-separated browser origins; same-origin is supported |
| `SOCIAL_WEBHOOK_SECRET` | Server/runtime secret | Only if webhook used | Protects social webhook endpoint |

## Removed variables

The application no longer uses:

- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_DATABASE_ID`
- `FIREBASE_DATABASE_ID`
- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_CLOUDINARY_UPLOAD_PRESET`

There is no Firebase Storage bucket and no named Firestore database selection. The browser uploads directly to Cloudinary only with server-generated signed parameters; there is no unsigned preset. Do not add a Cloudinary API secret, Firebase Admin credential, or Resend key to a `VITE_` variable.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Supply only owner-approved Firebase client/project values.
3. Configure Firebase Admin credentials for local protected API routes.
4. Add Cloudinary and Resend credentials only when authorized; mocked tests do not need real secrets.
5. Keep `.env.local` out of version control and confirm `git status` before commit.
