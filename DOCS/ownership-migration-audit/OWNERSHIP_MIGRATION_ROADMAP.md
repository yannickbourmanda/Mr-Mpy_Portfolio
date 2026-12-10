# Ownership Migration Roadmap

> Historical roadmap snapshot. Storage-rule and unsigned-preset steps below are superseded by the current Cloudinary-only architecture and signed-upload implementation.

## Execution principle

Preserve the application implementation and visual identity. Change CMS content, owner identity, external ownership, account security, and credentials only after approved migration inputs are available.

## Phase 1: Establish ownership decisions

1. Confirm that Mpy Nangkere Bertrand authorizes all proposed biography, CV, portrait, logo, contact, and social changes.
2. Choose independent versus shared Firebase and Cloudinary services.
3. Verify whether the domain and DNS are available for transfer.
4. Decide whether previous CMS content should be exported, transformed, or discarded.
5. Obtain a complete approved new identity/content package.

## Phase 2: Protect external infrastructure

1. Create or obtain a new Firebase project for the new owner.
2. Configure Firebase Authentication email/password access.
3. Create the new admin account and create `users/{uid}` with role `admin`.
4. Replace and lock down Firestore and Storage rules.
5. Replace `src/config/firebase.ts` environment values; do not expose secrets.
6. Create a new Cloudinary account or dedicated subaccount.
7. Configure an unsigned upload preset with allowed resource types and folder restrictions.
8. Configure server-side Cloudinary API credentials for delete/rename.
9. Verify Resend sender domain and set the new recipient.
10. Replace or remove previous analytics.

Exact files: `src/config/firebase.ts`, `.env.example`, `firebase.json`, `firestore.rules`, `storage.rules`, `src/services/cloudinary.ts`, `src/api-cloudinary.ts`, `api/index.ts`.

## Phase 3: Harden authorization

1. Remove or disable `/admin/setup` after initial setup.
2. Remove the hardcoded previous-owner email in `src/hooks/useAuth.ts`.
3. Implement Firestore rules for `users`, public content, and contact messages.
4. Require authentication and admin role for CMS write operations.
5. Restrict contact message reads/deletes to admins.
6. Require `SOCIAL_WEBHOOK_SECRET` and validate webhook payloads.
7. Add server-side contact validation and server-side rate limiting.
8. Fix contact success handling to reflect Resend/API response.
9. Enable CSP gradually after identifying required sources.

Exact files: `src/App.tsx`, `src/hooks/useAuth.ts`, `src/components/layout/ProtectedLayout.tsx`, `src/components/admin/Setup.tsx`, `src/pages/Contact.tsx`, `api/index.ts`, `firestore.rules`, `storage.rules`.

## Phase 4: Update identity and metadata

1. Replace platform metadata and the fixed platform ID.
2. Update `index.html`, `src/App.tsx`, `src/components/SEO.tsx`, and footer names.
3. Replace navbar logo and external brand link.
4. Update sitemap and canonical/domain values.
5. Add or replace favicon and Open Graph assets.
6. Replace fallback text in `src/pages/Home.tsx`, `src/pages/About.tsx`, `src/pages/Contact.tsx`, and portfolio/blog pages.
7. Remove or replace BN2 SMART references.

Exact files: `src/config/platform.ts`, `index.html`, `src/App.tsx`, `src/pages/Home.tsx`, `src/pages/About.tsx`, `src/pages/Contact.tsx`, `src/pages/Portfolio.tsx`, `src/pages/Blog.tsx`, `src/components/SEO.tsx`, `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`, `public/sitemap.xml`.

## Phase 5: Migrate content and assets

1. Prepare an approved, structured content inventory.
2. Replace CMS records for settings, homepage, about, timeline, skills, languages, contact, footer, services, publications, projects, and articles.
3. Replace portrait, logo, signature, CV, project images, publication files, and Open Graph image.
4. Remove or archive demo/fallback content where it could be mistaken for the new owner's work.
5. Test Cloudinary folders: `settings`, `Documents/CV`, projects, articles, publications, services, and general media.
6. Verify social and contact values.

Exact files: `src/config/defaultArticles.ts`, `src/pages/Portfolio.tsx`, `src/pages/ProjectDetail.tsx`, `src/pages/ArticleDetail.tsx`, `src/components/admin/Dashboard.tsx`, plus CMS records managed by admin components.

## Phase 6: Build and deploy

1. Restore dependencies reliably with `npm ci`.
2. Run `npm run lint`.
3. Run `npm run build`.
4. Add focused tests for authentication routing, contact submission, and CMS filtering if approved.
5. Verify public routes and admin routes against real data.
6. Verify SPA rewrites and API routes on Vercel.
7. Rotate old credentials and remove old-owner access after cutover.
8. Revoke previous Firebase users and Cloudinary/Resend credentials that are not transferred.
9. Scan Git history for secrets in the original repository copy.

## Risks

- Shared Firebase/Cloudinary/Resend credentials could retain previous-owner control.
- Open Firestore rules could expose contact messages and allow unauthorized writes.
- Publishing fallback demo content would fabricate new-owner experience.
- Unsigned Cloudinary uploads require external preset restrictions.
- A live Firebase project may contain unknown data not shown by source.
- A missing or incorrect platform ID migration would display the wrong CMS records.
- The contact form may claim success despite email failure.
- Dependency restoration/build verification is currently blocked by network failure.
