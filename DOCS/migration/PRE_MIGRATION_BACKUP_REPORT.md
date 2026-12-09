# Pre-Migration Backup Report

**Phase:** 0 — Protect and prepare  
**Recorded:** 2026-12-09 23:19 local time  
**Repository:** `C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio`  
**Baseline commit:** `fdc47ceece81415bd2d3f2711a47a5c5cc84a92a`

---

## 1. Backup summary

| Item | Value |
|---|---|
| Snapshot directory | `C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration\` |
| Archive | `C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration.zip` |
| Archive size | 21.46 MB |
| Archive SHA-256 | `678826B6719AD655700EBCA2C735B9AA6BD39C607813FD3B0AC6F2886EBE6F8E` |
| File count in snapshot | 146 |
| Integrity manifest | `SHA256_MANIFEST.csv` inside the snapshot directory (146 rows) |
| Location policy | Stored outside the application directory so it is not served, built or deployed. |

The snapshot is a byte-for-byte copy of the project at baseline, including source code, documentation, design references, local images and configuration templates. It intentionally excludes nothing from the workspace because there was no `node_modules`, no `.env` and no secret file at baseline.

The archive contains the previous owner's public and private project material. It must remain private and must not be committed to a public repository or deployed.

---

## 2. What was backed up

### 2.1 Repository content

- All 146 files under the project root, including:
  - `src/` (public pages, admin CMS, hooks, services, config, assets)
  - `api/` and `src/api-cloudinary.ts`
  - `components/ui/`, `hooks/`, `lib/`
  - `DOCS/01`–`DOCS/10`, `DOCS/Design/`, `DOCS/diagrams/`
  - `DOCS/ownership-migration-audit/`
  - `DOCS/Design/stitch_bertrand_executive_portfolio/`
  - `firestore.rules`, `storage.rules`, `firebase.json`, `vercel.json`, `vite.config.ts`, `tsconfig.json`, `package.json`, `package-lock.json`
  - `index.html`, `public/robots.txt`, `public/sitemap.xml`
  - `.env.example`, `.gitignore`, `README.md`

### 2.2 Git baseline

- Local Git repository initialised in Phase 0.
- Baseline commit `fdc47ce` preserves the untouched working tree.
- Migration branch `migration/mpy-nangkere-bertrand` was created from that commit.
- `git checkout master` or `git reset --hard fdc47ce` restores the baseline.

### 2.3 Not backed up (and why)

| Resource | Status | Reason |
|---|---|---|
| Live Firestore documents | **Not backed up** | No Firebase service account, no Firebase CLI, no Google Cloud ADC and no project access in this workspace. |
| Firebase Authentication users and roles | **Not backed up** | Same. Auth user exports require Admin SDK/owner access. |
| Firebase Storage objects | **Not backed up** | Same; Storage is initialised but is not the verified upload provider. |
| Cloudinary images, videos and documents | **Not backed up** | No Cloudinary cloud name, API key, API secret or account access. |
| Resend domain, recipients, templates and logs | **Not backed up** | No Resend API key or account access. |
| Google Analytics property and historical data | **Not backed up** | No Analytics access; the runtime ID is stored in Firestore. |
| Vercel/Render environment variables and deployment history | **Not backed up** | No platform credentials. |
| Domain DNS and certificate configuration | **Not backed up** | No registrar/DNS access. |
| Previous owner's Git history | **Not available** | The downloaded workspace had no `.git`; there was no remote history to copy. |

This is the most important limitation of Phase 0. A source snapshot is recoverable; the live production data is not yet recoverable from this workspace. No production data may be deleted until the account owner produces a real external export.

---

## 3. Previous-owner identity register

Line numbers refer to the baseline commit. These are the public and administrative identity references that must be replaced or removed.

### 3.1 Names, titles and brand

| Reference | File | Line(s) | Current value | Required action |
|---|---|---|---|---|
| HTML title | `index.html` | 6 | `Bandjim Narbe Narcisse Nasser - Portfolio & Blog Professionnel` | Replace with Mpy title |
| Meta description | `index.html` | 7 | Previous-owner description | Replace |
| Meta keywords | `index.html` | 8 | Previous-owner name and topics | Replace |
| Meta author | `index.html` | 9 | `Bandjim Narbe Narcisse Nasser` | Replace |
| Open Graph title/description | `index.html` | 10–11 | Previous-owner name | Replace |
| Global site title fallback | `src/App.tsx` | 59 | `Bandjim Narbe Narcisse Nasser` | Replace |
| Platform ID | `src/config/platform.ts` | 4 | `portfolio-narcisse` | Replace and migrate data deliberately |
| Platform display name | `src/config/platform.ts` | 5 | `Portfolio B. Narbe Narcisse` | Replace |
| Home hero title | `src/pages/Home.tsx` | 18 | `Bandjim Narbe` | Replace |
| Home hero subtitle | `src/pages/Home.tsx` | 19 | `Narcisse Nasser` | Replace |
| Home SEO description | `src/pages/Home.tsx` | 108 | Previous-owner description | Replace |
| Home portrait watermark | `src/pages/Home.tsx` | 164–165 | `BN2` / `SMART` | Replace or remove |
| About signature fallback | `src/pages/About.tsx` | 112 | `B. Narbe Narcisse` | Replace/remove |
| Contact SEO description | `src/pages/Contact.tsx` | 140 | Previous-owner description | Replace |
| Portfolio SEO description | `src/pages/Portfolio.tsx` | 80 | Previous-owner description | Replace |
| Blog SEO description | `src/pages/Blog.tsx` | 59 | Previous-owner description | Replace |
| Default SEO title | `src/components/SEO.tsx` | 31 | `Bandjim Narbe Narcisse Nasser` | Replace |
| Navbar brand fallback | `src/components/layout/Navbar.tsx` | 60–66 | `BN2 SMART`, link to `https://bn2smart.com` | Replace brand and internal link |
| Footer brand fallback | `src/components/layout/Footer.tsx` | 71 | `BN2 SMART` | Replace |
| Footer signature | `src/components/layout/Footer.tsx` | 130 | `B. Narbe Narcisse` | Replace/remove |
| Footer copyright | `src/components/layout/Footer.tsx` | 139 | `Bandjim Narbe Narcisse Nasser` | Replace |
| Admin settings default title | `src/components/admin/Settings.tsx` | 15 | Previous-owner name | Replace |
| Admin home defaults | `src/components/admin/HomeContent.tsx` | 17–18 | `Bandjim Narbe` / `Narcisse Nasser` | Replace |
| Admin About timeline defaults | `src/components/admin/About.tsx` | 65, 490 | `BN2 SMART` | Replace |
| Admin About signature placeholder | `src/components/admin/About.tsx` | 427 | `B. Narbe Narcisse` | Replace |
| CV download filename | `src/components/CVModal.tsx` | 36 | `CV_Narcisse_Nasser_Bandjim.pdf` | Replace |
| Login email placeholder | `src/components/admin/Login.tsx` | 69 | `admin@bnnnasser.com` | Replace |
| Setup email placeholder | `src/components/admin/Setup.tsx` | 129 | `admin@bnnnasser.com` | Replace |
| README author | `README.md` | 14, 381 | Previous-owner name | Rewrite |
| User guide | `DOCS/05_GUIDE_UTILISATEUR.md` | 11–13, 42, 59, 92, 136, 201, 282 | Previous-owner name | Rewrite |
| Administrator guide | `DOCS/04_GUIDE_ADMINISTRATEUR.md` | 213 | `Partenariat BN2 SMART/` | Rewrite |

### 3.2 Email, domains and external links

| Reference | File | Line(s) | Current value | Required action |
|---|---|---|---|---|
| Contact recipient fallback | `api/index.ts` | 88 | `yannick.detougou@aun.edu.ng` | Remove fallback; require approved `CONTACT_EMAIL` |
| Resend sender | `api/index.ts` | 87 | `onboarding@resend.dev` | Replace with verified sender domain |
| Hardcoded admin promotion | `src/hooks/useAuth.ts` | 37 | `yannick.detougou@aun.edu.ng` | Remove entirely |
| Webhook default platform ID | `api/index.ts` | 57 | `yannick-portfolio` | Replace with new platform ID |
| SEO canonical default | `src/components/SEO.tsx` | 19 | `https://bnnnasser.com` | Replace with approved Mpy domain |
| External brand link | `src/components/layout/Navbar.tsx` | 60 | `https://bn2smart.com` | Remove or replace |
| Environment example comment | `.env.example` | 11 | Previous-owner email | Replace |
| Sitemap domain | `public/sitemap.xml` | 4, 9, 14, 19 | `https://votre-site.com` | Replace with approved domain |
| Robots policy | `public/robots.txt` | All | Generic | Review for new domain |

### 3.3 Content and demo records

| Item | File | Line(s) | Finding |
|---|---|---|---|
| Home statistics | `src/pages/Home.tsx` | 50–55 | `15+` years, `50+` projects, `30+` partners, `10+` countries — unverified and must not be published for Mpy without evidence. |
| Home about/hero fallbacks | `src/pages/Home.tsx` | 15–56 | Previous-owner positioning and quote. |
| Default blog articles | `src/config/defaultArticles.ts` | 1–68 | Five previous-owner/BN2 SMART articles, including a partnership article that names Mpy Nangkere only as the M2E promoter. |
| Portfolio fallback projects | `src/pages/Portfolio.tsx` | 32–54 | Three generic project templates (urban development, public services, public-private partnerships). |
| Project detail fallbacks | `src/pages/ProjectDetail.tsx` | 21–51 | Same three templates with invented narrative details. |
| Article detail fallbacks | `src/pages/ArticleDetail.tsx` | 21–40 | Two generic articles about digital transformation and infrastructure. |
| Admin demo projects | `src/components/admin/Dashboard.tsx` | 82–113 | Five BN2 SMART/Impact/Finance demo projects. |
| Admin demo articles | `src/components/admin/Dashboard.tsx` | 115–156 | Five generic demo articles. |
| Dashboard traffic chart | `src/components/admin/Dashboard.tsx` | 309–317 | Hardcoded fake chart data labelled "Tendances vagues". |
| Admin About timeline defaults | `src/components/admin/About.tsx` | 65, 490 | `BN2 SMART` company examples. |

These fallbacks are not evidence of Mpy's experience. They must be removed, replaced with verified content, or replaced with honest empty states.

---

## 4. Media and document register

### 4.1 Local images

| File | Size | Apparent subject | Provenance | Decision |
|---|---|---|---|---|
| `src/assets/images/home_portrait_1781651811685.jpg` | ~1.3 MB | Corporate man portrait | Unknown; likely template/previous-owner asset | Do not use for Mpy until provenance is confirmed |
| `src/assets/images/about_corporate_1781651825361.jpg` | ~1.3 MB | Corporate man at desk | Unknown | Do not use |
| `src/assets/images/corporate_man_1781651849820.jpg` | ~1.3 MB | Corporate portrait | Unknown | Do not use |
| `src/assets/images/corporate_woman_1781651836421.jpg` | ~1.1 MB | Corporate portrait | Unknown | Do not use |

The audit already flagged these as previous/template assets. Nothing in the filenames establishes ownership or consent.

### 4.2 Design references

| File | Purpose | Status |
|---|---|---|
| `DOCS/Design/Template.png` | Previous-owner light portfolio mockup | Previous-owner design reference; archive only |
| `DOCS/Design/Admin.png` | Previous-owner admin dashboard screenshot | Previous-owner design reference; archive only |
| `DOCS/Design/Untitled (2).png` | Current dark navy portfolio/blog/services screenshots | Existing visual identity reference; keep private |
| `DOCS/Design/stitch_bertrand_executive_portfolio/` | Stitch design export for Mpy | Authorised design reference for Phase 1 comparison |
| `DOCS/Design/stitch_bertrand_executive_portfolio/783375306_1040982542136390_7136935934692_6332c4.png/screen.png` | M2E École Polytechnique banner | Likely Mpy-related, but ownership/usage permission not yet confirmed |

### 4.3 Documents

- The CV is stored in Firestore at `settings/cv` and in Cloudinary under `Documents/CV`. No local PDF was found.
- Publication documents are referenced through Firestore/Cloudinary. No local copies were found.
- No local signature image or logo file was found. Both are expected in Firestore (`about.signatureImage`, `settings.logo`).

No Mpy CV, portrait, signature, logo or publication file is present in the workspace.

---

## 5. Settings, contact details and social links register

### 5.1 Firestore settings documents

| Document | Fields observed or referenced | Notes |
|---|---|---|
| `settings/{platformId}` | `siteTitle`, `seoDescription`, `logo`, `facebook`, `linkedin`, `twitter`, `whatsapp`, `googleAnalyticsId` | Live values not accessible. |
| `settings/cv` | `url` | Live value not accessible. |
| `contact_page/{platformId}` | `title`, `description`, `address`, `phone`, `email` | Live values not accessible; rendered in Footer and Contact. |
| `about/{platformId}` | `title`, `biography`, `description`, `vision`, `mission`, `profileImage`, `signatureText`, `signatureImage`, `skillsIntroduction` | Live values not accessible. |
| `homepage/{platformId}` | `hero`, `aboutPreview`, `servicesPreview`, `portfolioPreview`, `statistics` | Live values not accessible. |

### 5.2 Social links

- Public rendering: `social_links` collection, filtered by `location` (`footer`, `contact` or `both`).
- Admin rendering: `src/components/admin/ContactManager.tsx` and `FooterManager.tsx`.
- Settings fallback fields: `facebook`, `linkedin`, `twitter`, `whatsapp` in `settings/{platformId}`.
- No actual social profile URL is hardcoded in source, so the live values cannot be recorded without Firestore access.
- The only hardcoded external link is `https://bn2smart.com` in the Navbar.

### 5.3 Contact and legal details

- Previous-owner recipient email is hardcoded in `api/index.ts` and `useAuth.ts`.
- No phone number is hardcoded in source; it comes from `contact_page`.
- No physical address is hardcoded in source; it comes from `contact_page`.
- Footer legal links point to `#` (`Mentions Légales`, `Confidentialité`) and have no pages.

---

## 6. Firebase configuration register

| Item | Value | Status |
|---|---|---|
| Firestore database ID in `firebase.json` | `ai-studio-fc468da0-1e1a-400e-88e6-f4b08255ca24` | Previous/AI Studio project identifier; must not be assumed to belong to Mpy |
| Firebase project ID | From `VITE_FIREBASE_PROJECT_ID` | Not set |
| Auth domain | From `VITE_FIREBASE_AUTH_DOMAIN` | Not set |
| Storage bucket | From `VITE_FIREBASE_STORAGE_BUCKET` | Not set |
| Web app ID | From `VITE_FIREBASE_APP_ID` | Not set |
| Admin SDK credentials | None found | Not available |
| Firebase CLI | Not installed | Not available |
| Google Cloud ADC | Not present | Not available |

The `firebase.json` database ID is a concrete previous-owner artifact. It must not be reused for Mpy unless the project is explicitly transferred and authorised.

---

## 7. Backup integrity and verification

Verification performed:

1. `robocopy` copied all 146 files from the project root to the snapshot directory.
2. `Compress-Archive` produced `2026-12-09_231937-pre-migration.zip`.
3. The archive SHA-256 was recorded (see section 1).
4. A SHA-256 manifest was generated for every file in the snapshot directory.

Recommended additional verification by the owner:

```powershell
# Compare an archive hash
Get-FileHash "C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration.zip" -Algorithm SHA256

# Recompute the manifest after any restore
Import-Csv "C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration\SHA256_MANIFEST.csv" |
  ForEach-Object {
    $actual = (Get-FileHash (Join-Path "C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration" $_.RelativePath) -Algorithm SHA256).Hash
    if ($actual -ne $_.SHA256) { Write-Warning "MISMATCH: $($_.RelativePath)" }
  }
```

---

## 8. Restore procedure

### 8.1 Restore source only

```powershell
cd C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio
git checkout master
git reset --hard fdc47ce
```

### 8.2 Restore the full snapshot

```powershell
$backup = "C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio-Backups\2026-12-09_231937-pre-migration"
$project = "C:\Users\yannick.detougou\Documents\Mr-MpyPortfolio"
robocopy $backup $project /E /MIR
```

`/MIR` mirrors the snapshot and will delete files created after the baseline. Use it only when a full rollback is intended.

### 8.3 Restore external data

Not possible from this workspace. The Firebase/Cloudinary/Resend owner must provide an export or restore point before production cutover.

---

## 9. Required owner actions for a complete backup

Before any live content is deleted or overwritten, the owner(s) of the external accounts must provide one of the following.

### Firebase

- A Firebase service account JSON for the previous project, used offline only, **or**
- An owner-run export:

```bash
gcloud firestore export gs://<private-backup-bucket>/pre-mpy-migration
```

- An Auth user export via Firebase Admin SDK or the Firebase console.
- A list of Storage objects if Firebase Storage contains any data.
- Firestore rules and index configuration from the live project.

### Cloudinary

- A full media export, or account access for an export of the `portfolio` folder hierarchy.
- The unsigned upload preset name and its restrictions.

### Resend

- The verified sender domain and current recipient configuration.
- Confirmation that the previous owner's domain and API key will be revoked or transferred.

### Deployment and domain

- Vercel project ownership and environment-variable inventory (names only; values can remain secret).
- Render service ownership, if used.
- Domain registrar/DNS ownership for the previous domain and the approved Mpy domain.

---

## 10. Risk statement

- The source is recoverable.
- The live external data is **not yet recoverable from this workspace**.
- Migrating the platform ID without a live data export could orphan CMS records.
- Publishing fallback/demo content would fabricate Mpy's professional history.
- Reusing the previous owner's Firebase, Cloudinary or Resend account would preserve previous-owner control and must be avoided unless explicitly authorised and transferred.

No previous-owner content has been deleted or overwritten in Phase 0.
