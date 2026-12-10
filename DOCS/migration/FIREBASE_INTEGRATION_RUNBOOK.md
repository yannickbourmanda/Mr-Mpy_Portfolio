# Firebase Integration Runbook

**Status:** Prepared; no owner Firebase project or live credentials were used.

## Target and isolation

- Application platform ID: `portfolio-mpy-nangkere-bertrand`.
- Previous-owner platform ID: `portfolio-narcisse`.
- No `.firebaserc` selects a project. No production project or database is authorized in this repository.
- Emulator tests use the isolated demo project `demo-mpy`; Firebase CLI treats `demo-*` projects as emulator-only.
- The Storage rules look up administrator roles in Firestore's `(default)` database. Until named-database Storage authorization is explicitly implemented and tested, select the default Firestore database for a production rollout.

Do not substitute a project ID from browser configuration for owner confirmation. The browser project (`VITE_FIREBASE_PROJECT_ID`) and server Admin target (`FIREBASE_PROJECT_ID`) must be confirmed as the same Mpy project before staging.

## Credentials and environment

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Browser/build | Firebase client configuration; these are not Admin credentials |
| `VITE_FIREBASE_DATABASE_ID` | Browser/build | Optional named Firestore database; leave blank for `(default)` |
| `FIREBASE_PROJECT_ID` | Server/runtime | Owner-confirmed Firebase Admin project; checked against the service account when supplied |
| `FIREBASE_DATABASE_ID` | Server/runtime | Optional Admin Firestore database; leave blank for `(default)` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Server/runtime secret | Service-account JSON for hosts without Application Default Credentials |
| `GOOGLE_APPLICATION_CREDENTIALS` | Local trusted environment | Path to a service-account JSON file; do not commit the file |

`FIREBASE_SERVICE_ACCOUNT_JSON` is parsed server-side, checked for required fields and checked against `FIREBASE_PROJECT_ID`. Malformed or mismatched credentials fail explicitly without printing credential values. The Admin SDK no longer falls back to the public `VITE_FIREBASE_DATABASE_ID`.

Use `.env.example` as a variable-name template only. Local API development loads `.env.local` first, then `.env` without overriding values already supplied by the shell. Put secrets in the hosting provider's secret store or an ignored local environment file. Never add credentials to source control or expose them through a `VITE_` variable.

## Local rules test

Requirements: Node.js supported by the installed Firebase CLI, Java, and network access to download the official emulator binaries on first run. The current CLI is `firebase-tools` 15.39.0. This environment uses Node 26; its `superstatic` dependency declares Node 20, 22, and 24, so use a supported Node release for reproducible emulator runs.

```powershell
npm run test:rules
```

This runs Firestore and Storage rules against the `demo-mpy` emulators on local ports 8180 and 9299. It does not read or write Firebase Cloud data. Run all automated tests with:

```powershell
npm test
```

The emulator suite covers singleton platform matching, platform/status-constrained public queries, direct draft and foreign-document denial, admin/non-admin Firestore operations, private media, and Storage MIME/role controls.

**Current validation result:** The first `npm run test:rules` attempt failed with `Error: An unexpected error has occurred` while downloading `cloud-firestore-emulator-v1.22.0.jar`. The official Firestore and Storage emulator JARs were then fetched from the configured Google Cloud Storage URLs using parallel byte-range requests and verified against the CLI-published SHA-256 values (Firestore `9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c`; Storage `0cd52db6f6271d62078f805220706377c849220b73bd68aa27078d977df9c900`). Retrying `npm run test:rules` started both emulators and passed all 5 tests (0 failed). The Firestore emulator emitted Java `sun.misc.Unsafe` deprecation warnings; the test process completed successfully. No live Firebase service was contacted.

### Database compatibility

Firestore rules resolve administrator records using the active database variable in `/databases/$(database)/documents/...`. Storage rules explicitly read administrator records from `/databases/(default)/documents/users/...`. Therefore:

- The default Firestore database is the only database configuration currently compatible with both rules files.
- Named-database compatibility is **not implemented or verified** for Storage authorization; do not select a named database until that lookup is deliberately redesigned and emulator-tested.
- No production database choice is owner-confirmed. Treat `(default)` as a documented implementation assumption, not proof of the production configuration.

## Staging and live change gates

Before any staging or production use:

1. The owner confirms the Firebase project ID, default database, billing/account ownership, and an authorized administrator.
2. Independently compare the client `VITE_FIREBASE_PROJECT_ID`, Admin `FIREBASE_PROJECT_ID`, Firebase Console target, and intended hosting environment.
3. Use a separate staging Firebase project and credentials. Do not copy production data into the emulator or staging without separate approval.
4. Review the content seed plan and target counts. `--plan` is offline; `--dry-run` reads the explicitly configured target; `--confirm` writes new records. The live modes were not run.
5. Run the authenticated admin and public publication acceptance checklist in staging.
6. Obtain explicit owner approval before any rules deployment, live seed, or production operation.

No live Firestore read, seed, rules deployment, or account change was performed for this phase.
