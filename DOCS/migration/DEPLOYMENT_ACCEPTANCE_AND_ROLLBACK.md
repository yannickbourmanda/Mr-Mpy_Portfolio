# Deployment, Acceptance, and Rollback

**Hosting evidence:** `vercel.json` routes `/api/*` to the Express serverless function and other paths to the SPA. No Render deployment configuration was found. This documents the existing Vercel architecture; it is not evidence that a Vercel project or domain is authorized.

## Release status

No staging or production deployment, domain/DNS change, hosting-account change, or live Firebase operation was performed. No production rollback target has been confirmed.

Before release, the owner must approve the hosting account/project, domain, Firebase project/database, administrator, content and assets, external services, and a specific deployment window. Keep preview/staging secrets separate from production secrets.

## Pre-deployment checklist

- [ ] Confirm the Vercel project and owner-approved production domain.
- [ ] Confirm client `VITE_FIREBASE_*` values and server `FIREBASE_*` values identify the same approved Mpy project; use the default Firestore database unless named-database Storage rules are implemented and tested.
- [ ] Set `APP_URL` and exact `ALLOWED_ORIGINS`; configure Resend and Cloudinary only after owner approval.
- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
- [x] Triage the initial 46 production dependency findings (19 moderate, 23 high, 4 critical); `npm audit --omit=dev` now reports 0 findings. Re-run the audit on the release candidate lockfile.
- [x] Validate rules in the `demo-mpy` emulator; all 5 Firestore/Storage rules tests passed. Review the exact rules diff before any separately approved deployment.
- [ ] In staging, test login, admin authorization, draft preview, publish/unpublish, public detail URLs, contact failure/success states, and mobile/tablet/desktop routes.
- [ ] Review the seed dry-run target/count summary; do not run `--confirm` without separate content and data-write approval.
- [ ] Confirm that the root and route canonical URLs use the approved host. The sitemap currently has no domain-specific entries and must be generated after the domain is confirmed.
- [ ] Inspect security headers on a Vercel preview: static responses receive CSP and browser security headers from `vercel.json`; API responses use Helmet. Confirm Firebase auth popups and all approved media endpoints work under CSP.
- [ ] Capture pre-release configuration, rules, and database backup references before a separately approved live change.

## Staging acceptance matrix

| Area | Acceptance evidence required |
|---|---|
| Public pages | Mpy platform only; no previous-owner content; neutral empty and invalid-ID states |
| Publication | Draft/private direct URLs denied; publish makes content visible; unpublish removes it; archive/delete follows CMS policy |
| Administrator | Authorized admin can save/reload; normal users and signed-out visitors cannot mutate CMS |
| Contact | Client/server validation; rate limit; persistence result distinguished from Resend delivery; no payload logging |
| Media | Owner-approved preset; Mpy namespace; administrator-only destructive operations; missing service configuration fails clearly |
| SEO/routing | Approved canonical host, accurate route metadata, no placeholder domain, API/SPA routes return expected status |
| Responsive UI | All eight Stitch-mapped routes verified at desktop, tablet, and mobile with populated and empty CMS states |

The emulator and unit suites are not substitutes for this authenticated staging matrix. No admin account, live email, or Cloudinary workflow has been tested.

## Rollback

1. Stop further publishing or content changes; record the deployment and data-write time.
2. Revert the Vercel deployment to the last owner-approved known-good release. A prior production deployment has not been identified in this work.
3. If rules caused the incident, restore only the owner-reviewed prior rules for the confirmed project and redeploy after explicit approval; do not blindly restore permissive legacy rules.
4. The content seed is create-only and skips existing documents. Roll back only reviewed seed-created document IDs after confirming ownership and taking a backup; never bulk-delete or alter previous-owner records.
5. Verify the public site, admin authorization, contact behavior, and platform isolation after rollback.
6. Record the incident, affected IDs, exact project/database, operator approval, and verification results.

No rollback was executed or tested against a live service.
