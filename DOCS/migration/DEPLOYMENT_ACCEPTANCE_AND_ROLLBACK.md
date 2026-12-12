# Deployment, Acceptance, and Rollback

**Hosting evidence:** `vercel.json` routes `/api/*` to the Express serverless function and other paths to the SPA. The root `server.ts` adds a Render Web Service profile that serves the built frontend and the same Express API from one origin. No deployment, hosting-account change, domain/DNS change, or live Firebase/Cloudinary operation was performed.

Local checks on this revision: 16 unit/API tests, 4 Firestore emulator rules tests, TypeScript, production build, dependency audit (0 findings), dependency tree, and API health all passed. Cloudinary requests were mocked; no external provider integration was tested.

## Release status

No production deployment or rollback target is confirmed. The current revision removes Firebase Cloud Storage and introduces authenticated signed Cloudinary uploads; Cloudinary and Resend live integrations remain untested.

## Render deployment profile

Single Render Node.js Web Service:

- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Binding:** `0.0.0.0:$PORT` (`PORT` defaults to 10000)
- **Node.js:** 22 LTS recommended

Render sets `NODE_ENV=production` at runtime. Do not force it during the build; if you do, use `npm ci --include=dev` because Vite and TypeScript are devDependencies.

Set all `VITE_*` variables before the build because Vite inlines them into the frontend bundle. Runtime secrets belong in Render's environment or secret store, never in a `VITE_*` variable. Vercel routing remains unchanged. No Render deployment was executed or verified.

## Pre-deployment checklist

- [ ] Confirm the hosting target (Vercel or Render), owner-approved domain, and release window.
- [ ] For Render, configure the build/start commands, `/api/health` health check, and all `VITE_*` build-time variables.
- [ ] Confirm `VITE_FIREBASE_PROJECT_ID` and `FIREBASE_PROJECT_ID` are the same owner-approved project; use its default Firestore database.
- [ ] Confirm Spark quota/billing eligibility and the authorized administrator.
- [ ] Set Cloudinary credentials only in the server secret store: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- [ ] Confirm signed uploads and `authenticated` raw document delivery are supported by the selected Cloudinary plan.
- [ ] Set Resend and exact owner-approved `APP_URL`/`ALLOWED_ORIGINS`; no credentials in `VITE_` variables.
- [ ] Run `npm test`, `npm run lint`, `npm run build`, `npm audit`, `npm ls --depth=0`, and the API health check.
- [ ] Verify CSP, Cloudinary delivery, Firebase login, and API responses on an authorized preview.
- [ ] Review Firestore rules and the Mpy platform ID; do not deploy rules without explicit approval.
- [ ] Provide owner-approved content, portrait, logo, CV, rights-cleared project media, contact/legal details, and canonical domain.

## Staging acceptance matrix

| Area | Acceptance evidence |
|---|---|
| Public pages | Mpy records only; drafts and foreign IDs denied; invalid IDs and missing content show neutral states |
| Administrator | Authenticated admin can save/reload CMS; signed-out and non-admin accounts cannot mutate it |
| Cloudinary upload | Admin receives signed params; platform and resource type are server-derived; extension/MIME/size and provider response are checked; metadata persists |
| Restricted documents | Raw document uses authenticated delivery; public users cannot retrieve it; admin receives a short-lived URL |
| Deletion/replacement | Foreign-platform IDs rejected; referenced assets are protected; CV replacement saves first; folder rename updates server-owned metadata |
| Contact | Client/server validation, rate limit, explicit provider failure state; authorized Resend delivery confirmed separately |
| Responsive UI | Eight Stitch-mapped routes at desktop/tablet/mobile, with populated and empty CMS states |
| Infrastructure | Firestore-only emulator and hosting API health pass; no Storage bucket/emulator configuration |

Mocked route tests are not evidence of live Cloudinary account access or upload capability. Validate the real plan, resource types, rate limits, file-size policy, and delivery behavior in staging before production.

## Cloudinary Free-plan assessment

The application uses signed uploads, normal public image/video delivery, raw documents, and Cloudinary authenticated delivery for restricted documents. Local tests validate request construction and access checks only. The Cloudinary Free plan currently describes 25 monthly credits shared across storage, bandwidth, and transformations; plan entitlements and actual account limits have not been tested with an authorized account. Recheck current terms and expected usage with the owner; do not assume the Free plan is unlimited.

## Rollback

1. Pause publishing and further uploads; record the release time and affected asset IDs.
2. Revert the hosting deployment to the last owner-approved build.
3. Do not delete Cloudinary objects during rollback. Preserve Firestore metadata and existing asset references until a separate reviewed cleanup.
4. If rules caused an incident, restore only the owner-reviewed prior rules for the confirmed Firebase project after explicit approval; do not restore permissive legacy rules blindly.
5. Do not use Firebase Storage or migrate data to another provider as an emergency workaround.
6. Verify public pages, admin authorization, Cloudinary access controls, contact behavior, and platform isolation after rollback.
7. Record the exact project, deployment, asset IDs, operator approval, and verification results.

No rollback was executed or tested against a live service.
