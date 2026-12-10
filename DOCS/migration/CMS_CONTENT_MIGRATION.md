# CMS Content Migration

**Phase:** 5 — CMS integration, validation and testing
**Platform ID:** `portfolio-mpy-nangkere-bertrand`
**Previous platform ID:** `portfolio-narcisse`

## 1. CMS schema and public reads

Public CMS-managed pages now read Firestore as their authority. Local content is not used as a fallback for projects, articles, services, timeline, skills, languages, or publications, so deleting or unpublishing a CMS record cannot leave a hidden static copy on the public site. The homepage retains its reviewed Mpy identity copy while CMS data loads.

| Collection/document | Document ID | Public access rule |
|---|---|---|
| `homepage` | `portfolio-mpy-nangkere-bertrand` | Platform-keyed singleton |
| `about` | `portfolio-mpy-nangkere-bertrand` | Platform-keyed singleton |
| `contact_page` | `portfolio-mpy-nangkere-bertrand` | Platform-keyed singleton |
| `settings` | `portfolio-mpy-nangkere-bertrand` | Platform-keyed public site settings |
| `settings` CV record | `portfolio-mpy-nangkere-bertrand-cv` | Separate platform-keyed CV record |
| `projects` | Auto/document ID | Mpy platform and `status == published` |
| `articles` | Auto/document ID | Mpy platform and `status in [Publié, published]` |
| `services` | Auto/document ID | Mpy platform and `status == active` |
| `publications` | Auto/document ID | Mpy platform and `status == published` |
| `timeline`, `skills`, `languages`, `social_links` | Auto/document ID | Mpy platform ID |
| `categories`, `media`, `activities` | Auto/document ID | Administrator-only, Mpy platform ID |
| `contact_messages` | Auto/document ID | Administrator-only; written only by the validated server API |

Public detail routes apply the same platform/status checks as their listings. A draft, missing-status record, foreign-platform record, or invalid ID renders as not found. Firestore rules deny public access to drafts, private media, contact messages, activities and administrator collections. The server-side projects endpoint is fixed to the Mpy platform and published status; the social webhook is constrained to Mpy and creates drafts.

## 2. Platform scoping and prior-owner preservation

- Public collection queries include `platformId == PLATFORM_CONFIG.id`; singleton reads use the Mpy platform document ID.
- Admin collection queries, media lookups, contact-message lists and CMS updates are scoped to Mpy. Detail edits verify the target record belongs to this platform before writing.
- The CV uses `settings/portfolio-mpy-nangkere-bertrand-cv`, not the former shared `settings/cv`.
- New Cloudinary uploads use a `portfolio-mpy-nangkere-bertrand/` folder namespace. Destructive server routes require Mpy media metadata and reject identifiers outside that namespace.
- Contact messages are no longer created directly from an anonymous browser write. The API validates, rate-limits and persists them using Firebase Admin.
- `firebase.json` no longer names the previous owner's Firestore database. No previous-owner documents or external assets were deleted or migrated.

Legacy documents without the Mpy `platformId` remain untouched and invisible under these rules. Rules have **not** been deployed or successfully tested against an emulator. An isolated rules test suite is now present, but its first run could not start because the official Firestore emulator download terminated; existing deployment configuration and data therefore need owner review before rollout.

## 3. Seed content review

The current source is `src/content/mpyContent.ts`; the create-only seed implementation is `scripts/seed-mpy-content.ts`. The legacy `DOCS/migration/cms-seed/verified-facts.json` and its old import instructions are not the executable migration path and must not be used to overwrite CMS records.

The offline plan contains **16 documents** in eight collections:

- Four singleton documents: homepage, about, settings and contact page.
- One Hope Givers project, explicitly attributed to M2E Polytechnique and marked published because S3 supports the relationship. No personal construction claim, budget, client testimonial or outcome is added.
- Two dated event timeline records: ENSTP panel and TEDxMoursal.
- Four unpublished, unattributed article-topic proposals.
- Five CMS categories (four article-topic categories and one project category).

Unverified expertise, focus areas, skills, language proficiency, publications, statistics, social links and owner contact details remain empty. The four topic proposals have a blank author, `Brouillon` status, no artificial historical date, and text stating that no article has been written or approved.

### Safe seed modes

```powershell
npm run seed:content -- --plan
npm run seed:content -- --dry-run
npm run seed:content -- --confirm
```

- `--plan` is offline and performs no Firebase access.
- `--dry-run` requires an explicit `FIREBASE_PROJECT_ID` and Firebase Admin credentials; it reads target documents but writes nothing.
- `--confirm` is the explicit create-only write mode. Existing documents are skipped, never merged or overwritten. A batch `create` fails rather than overwriting a document that appears after inspection.
- Both live modes print target Firebase project, Firestore database, Mpy platform ID, create/update/skip counts, unpublished-draft count and affected collections before any write.
- The seed refuses the known previous-owner database ID. `VITE_FIREBASE_PROJECT_ID` is not accepted as a seed target.

**Executed result:** offline `--plan` only. It proposed 16 creates, 0 updates, 4 drafts and eight collections. Existing-document skip count is unknown because no live read was authorized or performed. No live seed, emulator seed, or production write occurred.

## 4. Draft and publication lifecycle

Public article listing uses the exact published status values accepted by the existing CMS (`Publié` and `published`); project and publication lists require `published`; services require `active`. Client detail checks and Firestore rules mirror those requirements. Admin article/project/publication edits verify platform ownership, and admin save controls continue using existing CMS components.

Automated tests cover platform/status guards and seed create-only/idempotent planning. They do not execute the full authenticated CMS lifecycle (create, save, edit, preview, publish, unpublish and delete/archive) because no authorized Firebase admin account or emulator is available. Firebase rules have not been deployed, so the lifecycle still requires a staging integration test.

## 5. Contact workflow

The browser sends the contact payload only to `/api/contact`. The endpoint validates it with Zod, enforces a server-side five-per-ten-minute per-instance rate limit, checks the Mpy platform ID, persists the record through Firebase Admin, then attempts Resend delivery. It returns `200` with `emailSent: true` only when Resend accepts the send; if message persistence succeeds but mail configuration/provider delivery fails, it returns `202` and the UI accurately warns that the message was saved but email notification was not sent. Persistence failures return an error. Contact contents are not logged. The in-memory limiter is not a globally distributed limit across serverless instances.

Client-side required/email checks, honeypot, minimum form delay and a local cooldown remain. Automated tests cover invalid and foreign-platform requests, server rate limiting, persistence/provider-failure outcomes and API status handling. No authorized Resend configuration was used; successful email delivery is **not verified**. Recipient/sender configuration and Firebase Admin credentials remain required.

## 6. Admin workflow and remaining limitations

The existing administrator components remain in place for homepage, biography, timeline, expertise/services, projects, articles, publications, media, contact, social links, CV and messages. Firestore rules restrict CMS writes and private reads to an administrator whose user record has `role == admin`, and platform records are additionally scoped to Mpy.

The application type-check and production build pass; focused automated tests pass. A browser smoke test covered all eight mapped public views at desktop, tablet and mobile widths and found no horizontal overflow after correcting a tablet-only homepage decoration. The test rendered neutral/empty CMS states because the configured `demo-mpy` Firestore endpoint was unavailable.

Not verified in this environment:

- Firebase rules syntax/runtime against the emulator or live Firestore.
- Login, administrator CRUD/persistence, non-admin denial, media upload, or publication lifecycle with real accounts.
- Live target project/database identity, live seed counts, Resend delivery, Cloudinary operations, or production deployment.
- Full visual regression of populated CMS content.

No deployment, live seed, backup overwrite, or external-account operation was performed. Before proceeding, the owner must identify and authorize the Mpy Firebase project/database, supply Admin credentials, confirm Resend and Cloudinary configuration, and provide outstanding owner assets and contact details.

## 7. Rollback

The seed does not overwrite existing records; any documents it creates can be removed by their explicit IDs after review. Do not switch `PLATFORM_CONFIG.id` back to the previous owner. Do not deploy the revised Firestore rules until the target Firebase project and administrator access have been independently confirmed.

## 8. Firebase and media configuration

- Server Admin credentials may use `FIREBASE_SERVICE_ACCOUNT_JSON` or trusted-host Application Default Credentials; the service-account project is checked against `FIREBASE_PROJECT_ID`.
- Browser Firestore and Firebase Admin use the default `(default)` database only; named database selection is not supported.
- Firebase Cloud Storage and Storage rules are no longer part of the application. Cloudinary signed uploads are authorized by server-side Firebase ID-token and Firestore administrator checks.
- Current setup and release gates are recorded in [FIREBASE_INTEGRATION_RUNBOOK.md](./FIREBASE_INTEGRATION_RUNBOOK.md), [EXTERNAL_SERVICES_RUNBOOK.md](./EXTERNAL_SERVICES_RUNBOOK.md), [ENVIRONMENT_VARIABLE_MATRIX.md](./ENVIRONMENT_VARIABLE_MATRIX.md), and [DEPLOYMENT_ACCEPTANCE_AND_ROLLBACK.md](./DEPLOYMENT_ACCEPTANCE_AND_ROLLBACK.md).
