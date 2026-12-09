# Stitch → Existing Application Implementation Mapping

**Phase:** 4
**Purpose:** Record how the eight Stitch screens were translated into the existing React application **without duplicating routes** and **without importing Stitch's palette or unverified copy**.

---

## 1. Principle

Stitch was treated as a **structural and typographic reference**, not as a source of truth and not as a theme to copy.

- The repository palette is unchanged: navy `#051020` / `#0A192F` / `#030A14`, gold `#C5A059` / `#E2C485` / `#A3803D`.
- Stitch's ivory (`#F7F5F0`) and architectural-blue (`#315B79`) surfaces were **not** adopted.
- Stitch's copy (biography, dates, ONIC-T number, ONAPE, MeeGoPad, Conakry/Marseille) was **not** imported. See `MPY_CONTENT_VERIFICATION.md`.
- Every section reads Firestore; missing data produces an honest empty state.

---

## 2. Screen-to-route mapping

| # | Stitch screen | Existing route | Page component | Sections used | New route created? |
|---|---------------|----------------|----------------|---------------|--------------------|
| 1 | Homepage | `/` | `src/pages/Home.tsx` | Hero, identity roles, statistics, about preview, 8-slot expertise grid, project preview | No |
| 2 | About | `/a-propos` | `src/pages/About.tsx` | Editorial hero, portrait frame, biography, vision/mission, in-page index | No |
| 3 | Professional Experience | `/a-propos#parcours` | `src/pages/About.tsx` | Alternating vertical timeline | No — anchor only |
| 4 | Projects & Achievements | `/portfolio` + `/portfolio/:id` | `src/pages/Portfolio.tsx`, `ProjectDetail.tsx` | Featured project, hierarchical grid, category/search filters | No |
| 5 | Expertise | `/services` | `src/pages/Services.tsx` | Numbered two-column expertise grid, publications band | No |
| 6 | Education & Leadership | `/a-propos#formation` | `src/pages/About.tsx` | Education cards, skills grid, languages; leadership conveyed through the experience timeline | No — anchor only |
| 7 | Insights & Publications | `/blog` + `/blog/:id` + `/publications/:id` | `src/pages/Blog.tsx`, `ArticleDetail.tsx`, `PublicationDetail.tsx` | Featured article, publication cards, reading time | No |
| 8 | Contact | `/contact` | `src/pages/Contact.tsx` | Editorial hero, grouped form, channel list, response note | No |

### Why no mirror routes

- **Professional Experience** and **Education & Leadership** are two views of the same biography. They are rendered as anchored sections (`#parcours`, `#formation`) of `/a-propos`, with a `SectionIndex` table of contents. Creating `/experience` and `/education` would duplicate content, split SEO, and double the CMS reads.
- **Insights & Publications** already has both a stream (`/blog`) and two detail templates (`/blog/:id`, `/publications/:id`). The Stitch distinction between "insights" (articles) and "publications" (documents) is preserved by data, not by a new route.
- **Projects & Achievements** is one collection with hierarchy inside the page (featured + grid); no separate "achievements" route is warranted without verified achievement data.

**Final public route inventory:** `/`, `/a-propos`, `/portfolio`, `/portfolio/:id`, `/blog`, `/blog/:id`, `/services`, `/publications/:id`, `/contact`.
Admin routes are unchanged.

---

## 3. Design primitives introduced

New file: `src/components/ui/Editorial.tsx`.

| Primitive | Role | Notes |
|-----------|------|-------|
| `Eyebrow` | Gold rule + overline label | Replaces ad-hoc `flex items-center gap-4` blocks |
| `PageHero` | Editorial page header with optional meta column | Supports `index` ("01 domaines", "12 projets") and hides empty meta |
| `SectionIndex` | In-page anchored table of contents | Only renders declared anchors |
| `SectionLabel` | Numbered section heading | Used for `01`…`04` on About |
| `EmptyState` | Honest placeholder | Dashed border, neutral copy, optional provenance note |
| `SourceNote` | Small provenance line | Available for source attribution |

`src/components/ui/Section.tsx`:
- `SectionHeader` gained optional `description`, `index` and `action` props. Existing call sites remain compatible.
- Background semantics (`white` → navy, `gray` → navy-light, `navy` → navy-dark) were left untouched to avoid a visual regression.

---

## 4. Stitch element → implementation

### 4.1 Typography hierarchy
- Stitch: oversized display serif, small uppercase overlines, tight leading.
- Implemented: `PageHero` uses `font-serif` at `text-4xl → xl:text-7xl`, `leading-[1.02]`, overlines at `text-[10px] tracking-[0.4em]`, body at `text-white/55`.
- Preserved: Playfair Display headings (Phase 1) and Geist body.

### 4.2 Spacing rhythm
- Stitch: generous vertical bands and hairline dividers.
- Implemented: `Section` keeps `py-20 lg:py-32`; page heroes add `pb-14 lg:pb-20` with a single `border-b border-white/10`; section gaps use `space-y-20`.
- Grids use `gap-px` over a `bg-white/10` base to create precise 1px dividers without heavy cards.

### 4.3 Editorial layouts
- Implemented on About (8/4 hero split, 4/5 portrait frame), Portfolio and Blog (50/50 featured cards), Services (2-column numbered grid).
- All use asymmetric column ratios instead of centred marketing blocks.

### 4.4 Eight expertise areas
- Stitch presented eight expertise cards.
- Implemented: Home renders up to **8** services (`homeServices.slice(0, 8)`) in a `sm:grid-cols-2 lg:grid-cols-4` numbered grid.
- `/services` renders the full collection in a 2-column numbered grid with hover rule.
- **No expertise names were hardcoded.** If the collection is empty, an `EmptyState` appears.

### 4.5 Timeline and leadership
- Implemented: alternating timeline on `#parcours` (date, title, organisation, description, result), 2-column education cards on `#formation`.
- Leadership is not a separate invented section; it appears only through CMS experience entries that are verified.

### 4.6 Publication cards
- Implemented: metadata row (category · date · reading time), serif title, 3-line excerpt, footer with author and "Consulter".
- Reading time is computed from content (200 wpm) and never invented.

### 4.7 Project hierarchy
- Implemented: first filtered project becomes a full-width 50/50 featured card; remaining projects fall into a 3-column hairline grid. Result count is shown.
- Category and search filters retained from the existing CMS behaviour.

### 4.8 Contact form organisation
- Implemented as two numbered fieldsets: `01 Vos coordonnées` (first name, last name, email) and `02 Votre demande` (subject, message).
- The Phase 2 anti-spam controls are untouched: honeypot, 3-second timing check, 60-second localStorage rate limit, honest success/warning toasts.
- Contact channels and response time render only from CMS data.

### 4.9 Responsive behaviour
- Breakpoints used: `sm` 640px, `md` 768px, `lg` 1024px.
- Page hero: single column below `lg`, meta column above.
- Expertise: 1 → 2 → 4 columns.
- Timeline: single column below `md`, alternating above.
- Featured cards: stacked below `lg`, side-by-side above.
- In-page index scrolls horizontally with hidden scrollbar on small screens.
- **No viewport emulator testing was performed in this phase**; behaviour is asserted from the Tailwind breakpoint definitions only.

---

## 5. Deliberate deviations from Stitch

| Stitch choice | Repository choice | Reason |
|---------------|-------------------|--------|
| Ivory background | Navy background | Brand continuity; Phase 1/3 decision |
| "Civil Engineer · Entrepreneur · Education Leader" hero | "Mpy Nangkere Bertrand / Portfolio professionnel" | "Civil engineer" and "education leader" are not fully attested |
| ONIC-T number in header | No registration number | Unverified |
| Named projects and metrics | CMS-driven, hidden when empty | Unverified |
| Portrait photography | Labelled placeholder frame | No owner asset |
| Contact details in footer | Hidden until supplied | Unverified |

---

## 6. Files changed in Phase 4

| File | Change |
|------|--------|
| `src/components/ui/Editorial.tsx` | **New** editorial primitives |
| `src/components/ui/Section.tsx` | `SectionHeader` description / index / action |
| `src/pages/Home.tsx` | Hero roles, 8-slot expertise grid, empty state |
| `src/pages/About.tsx` | Full editorial rebuild, anchors, timeline/education/skills/languages, empty states |
| `src/pages/Services.tsx` | Editorial hero, numbered expertise grid, publication cards |
| `src/pages/Portfolio.tsx` | Editorial hero, featured/grid hierarchy, result count, empty state |
| `src/pages/Blog.tsx` | Editorial hero, featured article, reading time, empty state |
| `src/pages/Contact.tsx` | Grouped fieldsets, channel list, response note, empty state |
| `DOCS/migration/*` | Five Phase 4 reports + CMS seed |

This section records the Phase 4 visual implementation. Phase 5 preserves the same eight-screen-to-route mapping and records CMS, security, and responsive verification below.

---

## 7. Phase 5 integration and responsive verification

The eight Stitch screens remain mapped to the existing public routes and anchored sections above. No duplicate routes were introduced. Public CMS-managed pages now use Firestore as the authority rather than retaining local arrays that could bypass CMS publication controls.

### Publication and isolation behaviour

- Public articles require `platformId == portfolio-mpy-nangkere-bertrand` and status `Publié` or `published`; missing statuses and `Brouillon` are excluded.
- Projects and publications require the same platform ID and explicit `published` status. Project and article detail URLs independently enforce both checks.
- Services require `active`. The Firestore rules mirror these status checks and limit records to the Mpy platform.
- Public CV lookup uses the platform-specific settings document `portfolio-mpy-nangkere-bertrand-cv`; the former shared `settings/cv` path is no longer used.
- Unpublished editorial topics remain drafts and are absent from public listings and direct detail routes.
- The Hope Givers project remains published only with M2E-level attribution as described in the verification ledger.

### Responsive smoke test

Used the local development site and browser DOM measurements for all eight Stitch views (including the Experience and Education anchors) at desktop (1440×900), tablet (768×1024), and mobile (390×844). All eight views rendered their expected page heading and had no horizontal overflow after fixing a tablet-only decorative border on the homepage. The checked pages rendered the empty CMS state because the configured `demo-mpy` Firestore endpoint was unavailable; this was a layout smoke test, not a live-content or full visual regression test.

### Phase 5 code and test status

- Preserved the navy-and-gold palette and existing layouts; no ivory Stitch palette was introduced.
- `npm run lint`, `npm run build`, and `npm run test` were executed. The lint and tests passed; the build passed with existing chunk-size and mixed static/dynamic import warnings.
- Firestore and Storage rules were updated but not deployed or emulator-tested. No authenticated administrator session or live CMS workflow was available.
- The CMS seed was run in offline `--plan` mode only; there were no live Firebase reads or writes.
