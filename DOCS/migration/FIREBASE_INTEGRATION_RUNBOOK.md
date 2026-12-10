# Firebase Integration Runbook

**Status:** Firebase Auth, Firestore, and Admin remain in use. Firebase Cloud Storage is not required. No live Firebase operation was performed for this change.

## Architecture and target

- Application platform ID: `portfolio-mpy-nangkere-bertrand`.
- Browser Auth: Firebase email/password; public administrator registration is disabled.
- Browser Firestore and Firebase Admin use the default `(default)` database only.
- Admin routes verify Firebase ID tokens and read the user's `role` from the default database. Client-supplied roles/platform IDs are not authoritative.
- Firestore rules continue to require platform-specific paths/data and administrator access for private CMS/media records. Upload intents are server-only records and are denied to browser clients.
- Firebase Cloud Storage, Storage rules, bucket provisioning, and the Storage emulator are not used.

Do not use the former owner's project or credentials. The project ID and administrator must be confirmed by the owner before staging or any live access.

## Configuration

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Browser/build | Firebase client API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Browser/build | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Browser/build | Owner-approved project for client Auth/Firestore |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Browser/build | Firebase client configuration |
| `VITE_FIREBASE_APP_ID` | Browser/build | Firebase client configuration |
| `VITE_FIREBASE_MEASUREMENT_ID` | Browser/build, optional | Firebase Analytics measurement ID |
| `FIREBASE_PROJECT_ID` | Server/runtime | Owner-confirmed Firebase Admin project |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Server/runtime secret | Service account for hosts without ADC |
| `GOOGLE_APPLICATION_CREDENTIALS` | Local trusted environment | Path to service account JSON; never commit the file |

There are no Storage bucket or named-database variables. `VITE_FIREBASE_PROJECT_ID` and `FIREBASE_PROJECT_ID` must identify the same approved project. The Admin service-account project is checked against `FIREBASE_PROJECT_ID`.

Use `.env.example` for names only. Put secrets in an ignored local file or hosting secret store, never in the browser bundle or repository. Keep email/password authentication; do not enable phone authentication or Identity Platform without a separate billing review.

## Spark and default database

The application intentionally calls `getFirestore(app)` and `getFirestore(adminApp)` without a database ID. It does not initialize named databases.

Documented default Firestore free quotas are 1 GiB stored data, 50,000 reads/day, 20,000 writes/day, 20,000 deletes/day, and 10 GiB monthly outbound transfer. Confirm current pricing/eligibility in the owner's Firebase project before rollout.

Firebase Auth, default Firestore, and Firebase Admin are retained. The app does not require Cloud Functions or Firebase Storage.

## Local Firestore rules test

Requirements: a supported Node version for the installed Firebase CLI, Java, and first-run access to download the Firestore emulator. Current rules tests run only Firestore on port 8180 with the isolated project `demo-mpy`.

```powershell
npm run test:rules
npm test
```

These commands use the local emulator and do not read/write Firebase Cloud data. Tests cover Mpy platform paths, published versus draft direct access, administrator/non-administrator CMS access, private media, and denied upload-intent reads. There is no Storage emulator dependency.

Current verification: Firestore emulator started successfully on port 8180 and all 4 rules tests passed. No Storage emulator was started. Do not treat mocked Cloudinary route tests as live Cloudinary validation.

## Staging and live change gates

1. Owner confirms project ownership, project ID, default database, Spark status, and administrator account.
2. Compare client config, Admin config, Firebase Console target, and hosting environment.
3. Use an owner-approved staging Firebase project and separate credentials.
4. Run emulator rules tests and review the exact rules diff.
5. Test login, role checks, CMS save/reload, and publish/unpublish in staging.
6. Obtain separate explicit approval before live database reads/writes, rules deployment, Cloudinary asset operations, or production deployment.

No live Firestore read, seed, rules deployment, Storage provisioning, or account change is authorized by this runbook.
