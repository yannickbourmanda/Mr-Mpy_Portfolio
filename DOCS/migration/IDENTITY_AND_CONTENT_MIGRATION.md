# Identity and Content Migration Report

**Phase:** 3 — Replace previous-owner identity with Mpy Nangkere Bertrand and remove unverified content  
**Recorded:** 2026-12-09  
**Branch:** `migration/mpy-nangkere-bertrand`

---

## 1. Scope and rule applied

The only identity fact treated as verified is the name supplied in the migration directive: **Mpy Nangkere Bertrand**.

No biography, qualification, employer, date, registration number, project, client, statistic, testimonial, award, contact detail or social URL was invented. Where Mpy's information is not yet available, the interface now shows a neutral empty state instead of previous-owner or demo content.

The Stitch claims (ONIC-T registration, ENSTP, M2E, ONAPE, Hope Givers, France/China scope) were **not** published. They remain unverified research leads.

---

## 2. Identity changes

| Area | Before | After | File |
|---|---|---|---|
| Platform id | `portfolio-narcisse` | `portfolio-mpy-nangkere-bertrand` | `src/config/platform.ts` |
| Platform name | `Portfolio B. Narbe Narcisse` | `Portfolio Mpy Nangkere Bertrand` | `src/config/platform.ts` |
| Site title fallback | Previous owner | `Mpy Nangkere Bertrand` | `src/App.tsx`, `src/components/SEO.tsx`, `src/components/admin/Settings.tsx` |
| Navbar brand | `BN2 SMART`, external `bn2smart.com` | `MPY / Nangkere Bertrand`, internal home link | `src/components/layout/Navbar.tsx` |
| Footer brand | `BN2 SMART` | `MPY NANGKERE BERTRAND` | `src/components/layout/Footer.tsx` |
| Footer signature | `B. Narbe Narcisse` | `Mpy Nangkere Bertrand` | `src/components/layout/Footer.tsx` |
| Footer copyright | Previous owner | `Mpy Nangkere Bertrand` | `src/components/layout/Footer.tsx` |
| About signature | `B. Narbe Narcisse` | `Mpy Nangkere Bertrand` | `src/pages/About.tsx` |
| CV download filename | `CV_Narcisse_Nasser_Bandjim.pdf` | `CV_Mpy_Nangkere_Bertrand.pdf` | `src/components/CVModal.tsx` |
| HTML title/meta/author/OG | Previous owner | Mpy name, neutral description | `index.html` |
| SEO canonical domain | `https://bnnnasser.com` | Current browser origin (no invented domain) | `src/components/SEO.tsx` |
| Admin email placeholder | `admin@bnnnasser.com` | `admin@votre-domaine.com` | `src/components/admin/Login.tsx` |
| README author | Previous owner | `MPY NANGKERE BERTRAND` | `README.md` |
| User guide | Previous owner | Mpy name | `DOCS/05_GUIDE_UTILISATEUR.md` |
| Admin guide folder example | `Partenariat BN2 SMART` | `Partenariat Exemple` | `DOCS/04_GUIDE_ADMINISTRATEUR.md` |

The public site remains navy and gold. No palette, route, layout or component language was changed in this phase.

---

## 3. Removed content

### 3.1 Blog articles

- `src/config/defaultArticles.ts` previously shipped five previous-owner/BN2 SMART articles.
- It now exports an empty array.
- `src/pages/Blog.tsx` no longer falls back to default articles; it only displays CMS articles.
- `src/pages/ArticleDetail.tsx` no longer serves two hardcoded template articles.

### 3.2 Projects

- `src/pages/Portfolio.tsx` no longer falls back to three generic template projects.
- `src/pages/ProjectDetail.tsx` no longer serves three template projects with invented narratives and results.
- Project covers without an uploaded image now show “Visuel à venir” instead of a stock photo.

### 3.3 Home page

- Removed the unverified statistics (`15+` years, `50+` projects, `30+` partners, `10+` countries). The statistics band renders only when the CMS contains verified figures.
- Removed the previous-owner hero positioning, quote and biography preview.
- Replaced the `BN2 / SMART` portrait watermark with `MPY / PORTFOLIO`.
- The hero now reads “Mpy Nangkere Bertrand — Portfolio professionnel” with a neutral description that states content will be published once validated.
- About preview now states that the biography is being finalised.

### 3.4 About page

- Removed the previous-owner signature fallback.
- If no biography or description exists, the page states: “La biographie sera publiée prochainement, après validation des informations.”
- If there is no timeline, skills or languages data, the “Mon Parcours” section shows a neutral empty state instead of an unsupported track record.

### 3.5 Admin seeding

The admin area previously wrote fabricated content to Firestore automatically. All of it was removed:

| Seeder | Content removed | File |
|---|---|---|
| Timeline auto-seed | BN2 SMART, CNP Assurances, BNP Paribas Cardif, ALTICE/SFR, Peugeot, SOLYSTIC, Société Générale, Université Paris 8, TELECOM Saint-Étienne | `src/components/admin/About.tsx` |
| Skills auto-seed | Six unverified skill claims | `src/components/admin/About.tsx` |
| Languages auto-seed | Français, Anglais, Chinois | `src/components/admin/About.tsx` |
| About default text | Fabricated international-experience introduction | `src/components/admin/About.tsx` |
| Demo data function | Five demo projects and five demo articles | `src/components/admin/Dashboard.tsx` |

This is important beyond the public site: without removal, an administrator opening the CMS could unknowingly write previous-owner or fabricated history into Mpy's database.

### 3.6 Footer contact

- Empty address, phone or email fields are no longer rendered as empty links.
- When all contact fields are empty, the footer shows “Coordonnées à venir.”
- The unverified “Ingénierie civile · Éducation · Entrepreneuriat” descriptor added during Phase 1 was replaced with “Portfolio professionnel”.

---

## 4. Platform id change and data consequence

`PLATFORM_CONFIG.id` changed from `portfolio-narcisse` to `portfolio-mpy-nangkere-bertrand`.

Consequences:

- Public pages now read `homepage`, `about`, `contact_page`, `settings`, `services`, `publications`, `projects` and `articles` records tagged with the new id.
- Previous-owner records still stored under `portfolio-narcisse` are no longer displayed. They are **not deleted**.
- New content created through the admin CMS is written under the new id.
- The old records must be exported, archived and deliberately deleted by the account owner once Mpy's new content is ready.

This avoids publishing previous-owner content while preserving the old data for recovery.

---

## 5. What was deliberately not created

| Missing item | Current behaviour |
|---|---|
| Biography and career history | Neutral “being finalised” message |
| Professional title/descriptor | Only “Portfolio professionnel” |
| Portrait and about image | “Visuel à venir” placeholder |
| Logo and signature | Text fallback: Mpy's name |
| CV | Button renders only when `settings/cv` exists |
| Projects | Empty state until CMS records exist |
| Articles | Empty state until CMS records exist |
| Services | Empty state until CMS records exist |
| Publications | Empty state until CMS records exist |
| Phone, address, email | Footer: “Coordonnées à venir”; contact page renders fields only when present |
| Social links | Rendered only from the CMS |
| Domain | Current origin used for canonical/OG URLs |
| ONIC-T, ENSTP, M2E, ONAPE, Hope Givers and similar claims | Not published |

---

## 6. Verification

| Check | Result |
|---|---|
| `npm run lint` (`tsc --noEmit`) | Pass |
| `npm run build` (Vite production build) | Pass |
| Remaining previous-owner name/brand references in `src/`, `index.html`, `README.md`, `DOCS/` | None outside the historical audit and migration reports |
| Hardcoded demo articles/projects in public pages | Removed |
| Admin auto-seeding of fabricated content | Removed |
| Previous-owner email/admin promotion | Removed in Phase 2 |
| Platform id updated consistently | Yes |

Not verified:

- Live Firestore content (no credentials).
- Visual review in a browser (no Firebase configuration; pages render empty states).
- Real media uploads (no Cloudinary credentials).

---

## 7. Remaining identity work

Blocked until Mpy supplies and approves the data:

1. Final professional descriptor.
2. Biography, career and education entries.
3. Portrait, logo, signature and CV.
4. Project records and images.
5. Articles and publications.
6. Email, phone, address and social URLs.
7. Domain and final SEO description.
8. Confirmation of the Stitch research leads.

Until then, the site is honest about what is not yet published and no longer presents another person's history.

---

## 8. Rollback

```powershell
git log --oneline -4
git revert <phase-3-commit>
```

The platform id alone can be reverted with:

```powershell
git checkout HEAD~1 -- src/config/platform.ts
```

Reverting restores the previous-owner demo content. That is only appropriate for debugging, not for publication.
