# Developer Infrastructure Setup

## Requirements

- Node.js supported by the repository's Vite, TypeScript, Firebase CLI, and emulator dependencies (use Node 22 LTS for reproducible setup).
- npm.
- Java for the Firestore emulator.
- Git.

Firebase Auth, Firestore, and Firebase Admin remain application dependencies. Firebase Cloud Storage, its rules, bucket setup, and Storage emulator are not required.

## Install and run

```powershell
npm ci
npm run dev
```

`npm run dev` starts the Express API and Vite development middleware. The default local site is `http://localhost:3000`. Add owner-approved client configuration to `.env.local` if testing Firebase-backed features. Do not use production credentials for local testing.

## Production server

```powershell
npm ci
npm run build
npm start
```

`server.ts` serves the built frontend from `dist/` and the Express API from the same origin. It listens on `process.env.PORT` (10000 by default) and `0.0.0.0`. For Render, use `npm ci && npm run build` as the build command, `npm start` as the start command, and `/api/health` as the health check path. Configure `VITE_*` variables before the build; they are inlined by Vite.

## Firebase emulator

The emulator suite starts Firestore only, using the `demo-mpy` demo project on port `8180`.

```powershell
npm run test:rules
```

This command runs Firestore rules tests without connecting to a Firebase project. The first run downloads the official emulator JAR; Java and network access may be required.

## Test and build commands

```powershell
npm run lint
npm run test:unit
npm run test:rules
npm test
npm run build
npm audit
npm ls --depth=0
```

Cloudinary route tests use a fake Firestore store and mocked provider operations. They validate signature construction/verification, authorization, file policy, platform isolation, metadata persistence, restricted-download behavior, reference-safe deletion, and folder metadata updates. They do not prove the Cloudinary account, API credentials, plan entitlements, or actual delivery work.

## Media architecture

1. The admin browser requests an upload intent with its Firebase ID token.
2. Express verifies the token and Firestore admin role, selects the fixed Mpy platform, validates extension/MIME/size, and creates a short-lived intent.
3. Express signs Cloudinary parameters and returns the Cloudinary upload endpoint, resource type, delivery type, and API key. The secret never reaches the browser.
4. Browser uploads directly to Cloudinary with those signed parameters.
5. Browser posts the Cloudinary response to Express. Express verifies the Cloudinary response signature and expected ID/resource/format/size/URL, then saves asset metadata through Firebase Admin.
6. Public assets use `upload` delivery. Restricted raw documents use `authenticated` delivery and an authorized five-minute private download URL.
7. Deletion uses server-owned Firestore metadata and is blocked while any Mpy CMS record references the asset.

## Environment and secrets

See [Environment Variable Matrix](./ENVIRONMENT_VARIABLE_MATRIX.md) and `.env.example`. The application uses the default Firestore database only. Never commit Firebase Admin, Cloudinary, or Resend secrets or expose them through `VITE_` variables.

## External service setup gates

- Firebase project, Spark status, Auth method, Admin account, and credentials require owner confirmation.
- Cloudinary cloud name/key/secret and plan limits require owner authorization. No upload preset is needed.
- Resend API key, verified sender, and recipient require owner authorization; email delivery remains unverified until a staging test.
- Do not deploy, alter DNS, or perform live Firebase/Cloudinary operations without explicit approval.
