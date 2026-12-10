# Asset and Media Inventory

**Phase:** 4
**Purpose:** Establish which images and media exist, who owns them, and which may be published.

> Rule: an asset may only be published if its ownership or licence is confirmed **and** the person or subject it represents is confirmed. Unverified stock imagery must never be presented as Mpy Nangkere Bertrand.

---

## 1. Local repository assets

Location: `src/assets/images/`

| File | Size | Referenced in code? | Likely nature | Rights status | Decision |
|------|------|---------------------|---------------|---------------|----------|
| `about_corporate_1781651825361.jpg` | ~1.32 MB | No | Generic corporate stock portrait/office | Unknown | **Do not publish.** Not referenced; not Mpy. |
| `corporate_man_1781651849820.jpg` | ~1.30 MB | No | Generic corporate stock male portrait | Unknown | **Do not publish.** Could be mistaken for Mpy. |
| `corporate_woman_1781651836421.jpg` | ~1.20 MB | No | Generic corporate stock female portrait | Unknown | **Do not publish.** Not Mpy. |
| `home_portrait_1781651811685.jpg` | ~1.15 MB | No | Generic "home portrait" stock image | Unknown | **Do not publish.** Must not become the hero portrait. |

Notes:
- None of these files is imported anywhere in `src/`. They are orphaned pre-migration assets.
- They are large (≈1.2 MB each) and unoptimised; even if licensed, they would need conversion to WebP/AVIF before production.
- Recommendation: keep them out of the build. They are not deleted in this phase so the owner can confirm provenance; deleting user files without confirmation would be destructive.

---

## 2. Stitch reference assets

Location: `DOCS/Design/stitch_bertrand_executive_portfolio/`

| Asset | Size | Dimensions | Role | Rights status | Decision |
|-------|------|------------|------|---------------|----------|
| `783375306_1040982542136390_7136935934692_6332c4.png/screen.png` | ~527 KB | 960 × 400 | Stitch screen capture / banner reference | Generated reference, not an owned photograph | **Reference only.** Do not publish. |
| 16 × `code.html` (8 pages × desktop/mobile) | 10–29 KB each | n/a | Layout and typography reference | Generated markup | **Reference only.** Not shipped. |
| `mpy_nangkere_bertrand_design_system.md` | ~8 KB | n/a | Palette, type, spacing notes | Documentation | Reference only. |

### Remote images embedded in the Stitch HTML

The Stitch screens reference images hosted on `lh3.googleusercontent.com/aida/...`. These are:

- ephemeral generation URLs, not durable assets;
- of unknown licence and provenance;
- not necessarily depicting Mpy.

**Decision:** none of these URLs may be referenced in production. If a Stitch composition is reproduced, it must use an owner-supplied asset instead.

---

## 3. Current live media paths (code)

| Surface | Field | Source | Fallback behaviour |
|---------|-------|--------|--------------------|
| Home hero portrait | `homepage/{platformId}.hero.image` | CMS / Cloudinary | "MPY PORTFOLIO" monogram block |
| Home about preview | `homepage/{platformId}.aboutPreview.image` | CMS | "Visuel à venir" frame |
| About portrait | `about/{platformId}.profileImage` | CMS | "Portrait à venir" frame |
| About signature | `about/{platformId}.signatureImage` | CMS | Italic name text |
| Project covers | `projects.coverImage` | CMS | "Visuel à venir" |
| Article covers | `articles.coverImage` | CMS | "Visuel à venir" |
| Publication covers | `publications.image` | CMS | No image block |
| Logo | `settings/{platformId}.logo` | CMS | Text wordmark "MPY / Nangkere Bertrand" |
| CV | `settings/cv.url` | CMS / Cloudinary | Button hidden |
| Media library | `media` collection | Cloudinary | Empty state |

All image `alt` text is either the content title or an explicit description; no image is described as Mpy unless the CMS field is the verified portrait.

---

## 4. Upload pipeline

- The authenticated browser requests signed Cloudinary parameters from Express. The server derives the platform/folder, validates extension/MIME/size, assigns the resource and access type, and does not expose the API secret.
- Uploads go directly from the browser to Cloudinary with a short-lived signature. Images use `image`, videos use `video`, and documents use `raw`.
- Express verifies the Cloudinary response signature, resource type, format, URL and actual byte count before persisting asset metadata in the admin-only Firestore `media` collection.
- Public content uses `upload` delivery. Restricted documents use Cloudinary `authenticated` delivery and an administrator-only expiring download link.
- Deletion and folder rename go through authenticated backend routes. Deletion resolves server-side metadata and refuses assets referenced by Mpy CMS content.
- Firebase Cloud Storage, its SDK initialization, rules, bucket, and emulator are not used. No unsigned Cloudinary preset is required.

### Required production settings

| Setting | Recommendation |
|---------|----------------|
| Signed upload | Verify owner-approved Cloudinary limits, allowed formats, resource types, and maximum sizes in staging |
| Transformations | `f_auto,q_auto`, responsive widths 480/960/1440 |
| Formats | AVIF/WebP delivery, JPEG fallback |
| Naming | `portfolio-mpy/{section}/{slug}-{timestamp}` |
| Backups | Cloudinary backup or periodic export |

---

## 5. Assets still required from the owner

| # | Asset | Purpose | Format | Notes |
|---|-------|---------|--------|-------|
| A-1 | Portrait photograph | Home hero, About | ≥ 2000 px on long edge, portrait 4:5 | Written usage confirmation |
| A-2 | Logo (light + dark) | Navbar, Footer | SVG preferred, PNG fallback | Transparent background |
| A-3 | Signature | About, Footer | PNG/SVG, transparent | Optional |
| A-4 | CV | About CTA | PDF/A, ≤ 5 MB | Must match verified content |
| A-5 | Project images | Portfolio cards/details | ≥ 1600 px wide | Client authorisation per project |
| A-6 | Publication covers | Services/Blog | 16:9, ≥ 1200 px | Rights per document |
| A-7 | Social preview image (OG) | Sharing | 1200 × 630 | Can be a typographic card if no portrait |
| A-8 | Favicon / app icons | Browser/PWA | SVG + 192/512 PNG | Brand mark |
| A-9 | M2E / Hope Givers visuals | Project detail | ≥ 1600 px wide | Written permission from M2E and the client |

Until A-1 to A-4 arrive, the UI shows the labelled placeholders described above.

---

## 6. Media QA checklist

- [ ] No stock image is labelled as Mpy.
- [ ] Every published image has a known owner or licence.
- [ ] Every project/client image has written permission.
- [ ] `alt` text present and descriptive.
- [ ] Images served with `f_auto,q_auto` and explicit dimensions.
- [ ] No remote `lh3.googleusercontent.com/aida` URL in production.
- [ ] CV PDF matches the verified claims in `MPY_CONTENT_VERIFICATION.md`.
- [ ] Signature and logo have transparent backgrounds.
- [ ] OG image exists and is 1200 × 630.
- [ ] Total hero payload under ~300 KB.
