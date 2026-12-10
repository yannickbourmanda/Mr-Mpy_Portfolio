# Functionality and Test Audit

> Historical audit snapshot from before signed Cloudinary uploads were implemented. Refer to the current migration runbooks for current behavior and validation.

## Verification legend

- Implemented: direct source implementation found.
- Partial: implementation found with gaps or fallback behavior.
- Unimplemented: explicitly absent.
- Not verifiable: external credentials/data/deployment needed.

## Public functionality

| Feature | Status | Evidence |
|---|---|---|
| Public SPA routing | Implemented | `src/App.tsx` |
| Real-time home CMS | Implemented | `src/pages/Home.tsx`, `src/App.tsx` |
| About/timeline/skills/languages | Implemented | `src/pages/About.tsx` |
| Portfolio search/filter/detail | Implemented/partial | fallback templates and live Firestore |
| Blog search/filter/detail | Implemented/partial | live articles plus built-in fallback articles |
| Services/publications | Implemented | `src/pages/Services.tsx` |
| Contact page and social links | Implemented | `src/pages/Contact.tsx` |
| Contact Firestore storage | Implemented | direct `addDoc` |
| Resend email | Partial | API exists but credentials/domain/status unverified |
| SEO metadata | Partial | dynamic title/description but fixed/fallback URL and index metadata |
| Google Analytics | Partial | runtime CMS ID, external property unverified |
| Responsive navigation | Implemented | Tailwind and React layout |
| Motion/animations | Implemented | Motion transitions and CSS |

## CMS/admin functionality

| Feature | Status | Evidence |
|---|---|---|
| Email/password login | Implemented | `src/components/admin/Login.tsx` |
| Setup/create account | Implemented | public setup route |
| Role guard | Implemented | `src/components/layout/ProtectedLayout.tsx` |
| User approval/role management | Implemented | `src/components/admin/UsersManager.tsx` |
| Home CMS | Implemented | `src/components/admin/HomeContent.tsx` |
| About/timeline/skills/languages CMS | Implemented | `src/components/admin/About.tsx` |
| Project CMS | Implemented | `src/components/admin/Portfolio.tsx` |
| Blog/article CMS | Implemented | `src/components/admin/Blog.tsx` |
| Services CMS | Implemented | `src/components/admin/ServicesManager.tsx` |
| Publications CMS | Implemented | `src/components/admin/PublicationsManager.tsx` |
| Contact/footer CMS | Implemented | matching admin components |
| Media library | Implemented/partial | Cloudinary upload metadata and delete routes |
| CV management | Implemented/partial | Cloudinary upload and Firestore metadata |
| Message management | Implemented | `src/components/admin/Messages.tsx` |
| Activity tracking | Implemented | `src/services/activityService.ts` |
| Media folder rename | Partial | updates Firestore metadata and calls server route |

## Backend functionality

| Feature | Status |
|---|---|
| Express health/log endpoints | Implemented |
| Contact endpoint | Implemented, credential-dependent |
| Social webhook | Implemented, secret-dependent and weakly authenticated |
| Cloudinary delete | Implemented, credential-dependent |
| Cloudinary folder rename | Implemented, credential-dependent |
| Project API | Explicitly unimplemented |
| Validation/rate limiting | Incomplete |
| Automated error handling | Partial |

## Security and runtime issues

- Critical: Firestore rules allow public read and write.
- High: social webhook secret is optional in a way that bypasses authentication.
- High: public setup route and first-user promotion require operational review.
- Medium: contact form trusts browser checks and localStorage only.
- Medium: frontend logs form payloads to the console.
- Medium: contact form can claim success after email failure.
- Medium: no server-side authorization for direct Firestore mutations.
- Medium: Cloudinary unsigned preset is exposed as expected for unsigned uploads, but preset restrictions must be configured externally.
- Low/medium: CSP is disabled in Helmet.

## Build and test status

- `package.json` defines `build` and `lint` scripts.
- No `test` script and no test files were identified.
- Dependencies were not initially installed.
- `npm ci` was attempted as a non-destructive dependency restoration. It failed with network `ECONNRESET` during package download.
- Subsequent `npm run build` and `npm run lint` could not find `vite` or `tsc`, so build/type-check results are unavailable.
- No source files were modified during this audit.

## Broken or ambiguous behavior

- `src/pages/Blog.tsx` calls `article.createdAt?.toDate().toLocaleDateString` when `createdAt` may be absent or non-Timestamp; this can require verification against live data.
- Several detail pages include fallback objects, so links may appear functional without live CMS records.
- Footer legal links are placeholders using `to="#"`.
- No 404 catch-all route is defined.
- Mobile/desktop UI and live runtime were not browser-tested because external data/credentials are unavailable.
