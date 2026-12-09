# CMS Content Migration

**Phase:** 4
**Scope:** How content moves from the pre-migration site to the Mpy Nangkere Bertrand platform, how the CMS is scoped, and what the site renders when data is missing.

---

## 1. Platform identity

| Item | Value |
|------|-------|
| Platform ID | `portfolio-mpy-nangkere-bertrand` |
| Previous ID | `portfolio-narcisse` |
| Config file | `src/config/platform.ts` |

Every Firestore read/write is now keyed by `platformId` or by a document id equal to the platform id. The previous person's records are **not deleted**; they are simply no longer queried.

---

## 2. Collection and field map

| Collection / doc | Document id | Consumed by | Key fields | Empty behaviour |
|------------------|-------------|-------------|------------|-----------------|
| `homepage` | `portfolio-mpy-nangkere-bertrand` | `Home.tsx` | `hero.*`, `hero.roles[]`, `aboutPreview.*`, `servicesPreview.*`, `portfolioPreview.*`, `statistics[]` | Defaults from component state; statistics band hidden |
| `about` | `portfolio-mpy-nangkere-bertrand` | `About.tsx`, `Footer.tsx` | `headline`, `title`, `biography`, `description`, `vision`, `mission`, `skillsIntroduction`, `profileImage`, `signatureImage`, `signatureText` | `EmptyState`; portrait frame; italic name signature |
| `timeline` | auto | `About.tsx` | `platformId`, `type` (`experience`/`education`), `startDate`, `endDate`, `title`, `company`, `status`, `description`, `result`, `order` | Empty state for experience and education |
| `skills` | auto | `About.tsx` | `platformId`, `name`, `order` | Empty state |
| `languages` | auto | `About.tsx` | `platformId`, `name`, `order` | Empty state |
| `projects` | auto | `Home.tsx`, `Portfolio.tsx`, `ProjectDetail.tsx` | `platformId`, `title`, `description`, `objectives`, `methodology`, `results`, `categoryId`, `status`, `coverImage`, `createdAt` | "Visuel à venir"; empty state |
| `services` | auto | `Home.tsx`, `Services.tsx` | `platformId`, `title`, `description`/`desc`, `iconName`, `status`, `order` | Empty state |
| `publications` | auto | `Services.tsx`, `PublicationDetail.tsx` | `platformId`, `title`, `category`, `date`, `author`, `shortDescription`, `image`, `status`, `order` | Empty state |
| `articles` | auto | `Blog.tsx`, `ArticleDetail.tsx` | `platformId`, `title`, `content`, `coverImage`, `categoryId`, `status`, `createdAt` | Empty state |
| `contact_page` | `portfolio-mpy-nangkere-bertrand` | `Contact.tsx`, `Footer.tsx`, `Navbar.tsx` | `title`, `description`, `address`, `phone`, `email`, `responseTime` | Coordinates empty state; form still usable |
| `social_links` | auto | `Contact.tsx`, `Footer.tsx` | `platformId`, `platform`, `url`, `location` (`contact`/`footer`/`both`), `order` | Icons hidden |
| `settings` | `portfolio-mpy-nangkere-bertrand` | `Navbar.tsx`, `Footer.tsx` | `logo`, `siteTitle`, `linkedin`, `twitter` | Text wordmark |
| `settings/cv` | `cv` | `About.tsx` | `platformId`, `url`, `publicId`, `filename` | CV button hidden unless `platformId` matches |

---

## 3. Critical change: platform scoping of shared collections

### Problem found in Phase 4

`timeline`, `skills`, `languages`, `social_links` and `settings/cv` were read **without a platform filter**. After the Phase 3 identity change, the previous person's biography fragments, skills, social links and CV could still render on Mpy's public site.

### Fix applied

| Surface | Before | After |
|---------|--------|-------|
| `About.tsx` timeline | `collection('timeline')` | `where('platformId', '==', PLATFORM_CONFIG.id)` |
| `About.tsx` skills | `collection('skills')` | `where('platformId', '==', PLATFORM_CONFIG.id)` |
| `About.tsx` languages | `collection('languages')` | `where('platformId', '==', PLATFORM_CONFIG.id)` |
| `About.tsx` CV | any `settings/cv` | only if `cv.platformId === PLATFORM_CONFIG.id` |
| `Contact.tsx` social | `collection('social_links')` | `where('platformId', '==', PLATFORM_CONFIG.id)` |
| `Footer.tsx` social | `collection('social_links')` | `where('platformId', '==', PLATFORM_CONFIG.id)` |
| Admin `About.tsx` | global reads/writes | platform-scoped reads, `platformId` written |
| Admin `ContactManager.tsx` | global socials | platform-scoped, `platformId` written |
| Admin `FooterManager.tsx` | global socials | platform-scoped, `platformId` written |
| Admin `CVManager.tsx` | CV without scope | writes `platformId` |

### Consequence

Legacy documents that have no `platformId` are invisible to the public site. They remain in Firestore for audit. To re-publish any of them for Mpy, the owner must edit and save the entry through the admin, which adds the correct `platformId`.

---

## 4. Seed content

A verified-only seed lives at:

```
DOCS/migration/cms-seed/verified-facts.json
```

It contains:

- one `homepage` document with hero roles (`Ingénieur`, `Entrepreneur`, `Fondateur de M2E`, `Enseignant à l'ENSTP`);
- one `about` document with a biography built only from S1–S3;
- three `timeline` entries (ENSTP panel, TEDxMoursal, Hope Givers project);
- one `projects` entry (Hope Givers Conference Center);
- empty `services`, `publications`, `articles`, `skills`, `languages`, `social_links`.

Each entry carries `sourceId` / `sourceUrl` for audit. These fields are ignored by the UI but preserved in Firestore.

### Import procedure (Admin SDK)

1. Create a service account in the target Firebase project and download the key **outside the repository**.
2. Run a one-off Node script with `firebase-admin`:

```js
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import seed from './DOCS/migration/cms-seed/verified-facts.json' assert { type: 'json' };

initializeApp({ credential: cert(process.env.GOOGLE_APPLICATION_CREDENTIALS) });
const db = getFirestore();

const { documents } = seed;
await db.doc(`homepage/${documents.homepage._id}`).set(documents.homepage, { merge: true });
await db.doc(`about/${documents.about._id}`).set(documents.about, { merge: true });

for (const item of documents.timeline) {
  const { _id, ...data } = item;
  await db.collection('timeline').doc(_id || undefined).set(data);
}
for (const item of documents.projects) {
  const { _id, ...data } = item;
  await db.collection('projects').doc(_id || undefined).set({
    ...data,
    createdAt: Timestamp.now(),
  });
}
```

3. Do **not** import the `$comment`, `sources`, `excludedByDesign` or `platformId` top-level keys as documents.
4. Verify each page renders the seeded content and no legacy content.

> No import is attempted in this phase: there are no live credentials and no owner authorisation to write to the production database.

---

## 5. What stays empty, deliberately

| Section | Reason |
|---------|--------|
| Services / expertise (8 areas) | No verified expertise list |
| Publications | No verifiable bibliography |
| Skills | No verified skill list |
| Languages | No verified language list |
| Statistics | No verified figures |
| Contact details | Owner has not supplied them |
| Social links | Owner has not supplied them |
| Portrait, logo, signature, CV | Owner assets missing |

The UI renders honest, neutral placeholders for every one of these.

---

## 6. Admin workflow after migration

1. Sign in to `/admin`.
2. Every editable collection now writes `platformId = portfolio-mpy-nangkere-bertrand`.
3. Content added today appears on the public site immediately (subject to `status`).
4. Deleting a timeline/skill/language/social entry only affects the current platform.
5. The CV manager writes `platformId`; an older unscoped CV stays hidden until re-uploaded.

---

## 7. Content QA checklist

- [ ] `homepage` hero roles contain only verified descriptors.
- [ ] `about.biography` contains no degree, ONIC-T number, ONAPE or MeeGoPad claim.
- [ ] `timeline` entries each have a `sourceUrl`.
- [ ] `projects` entry is described at organisation level (M2E), not as a personal build.
- [ ] No `services` entry exists without an owner-approved description.
- [ ] No social link points to another person's profile.
- [ ] `settings/cv.platformId` matches the platform before the CV button appears.
- [ ] No legacy document is visible in the public UI.
- [ ] All images have known rights (`ASSET_AND_MEDIA_INVENTORY.md`).
- [ ] Every empty section shows the intended empty state, not a blank gap.

---

## 8. Rollback

| Scenario | Action |
|----------|--------|
| Seeded content is wrong | Delete the seeded docs by id; the UI returns to empty states |
| Admin scoping breaks a workflow | Revert the Phase 4 commit; legacy behaviour returns |
| Need the previous portfolio | Change `PLATFORM_CONFIG.id` back to `portfolio-narcisse`; no data was deleted |
| Accidental public leak of legacy data | Re-apply the `platformId` filters; verify with a logged-out browser |

---

## 9. Known limitations

- Firestore rules must allow the new equality queries. No composite index is required because sorting happens client-side.
- The seed script is documentation, not an executed migration. It has not been run against a live project.
- `settings/cv` remains a single global document; scoping is enforced by a `platformId` field rather than by document id.
