# Stitch Design Comparison

**Phase:** 1 — Stitch design comparison and minor improvements  
**Recorded:** 2026-12-09  
**Existing site:** React/Vite implementation in `src/`  
**Stitch reference:** `DOCS/Design/stitch_bertrand_executive_portfolio/`

---

## 1. Evidence available

The Stitch export is present and usable as a visual reference.

| Source | Content |
|---|---|
| `mpy_nangkere_bertrand_design_system.md` | Colours, typography, spacing, elevation, shape, motion and voice specification. |
| `homepage_desktop/code.html`, `homepage_mobile/code.html` | Executive hero, three focus areas, dark thesis section, selected highlights, footer. |
| `about_desktop/code.html`, `about_mobile/code.html` | Biography, philosophy, academic background, registration, entrepreneurial journey, international exposure, milestone record. |
| `professional_experience_desktop/code.html`, `professional_experience_mobile/code.html` | Filterable experience timeline. |
| `projects_achievements_desktop/code.html`, `projects_achievements_mobile/code.html` | Filterable project/institutional references. |
| `expertise_desktop/code.html`, `expertise_mobile/code.html` | Eight capability areas. |
| `insights_publications_desktop/code.html`, `insights_publications_mobile/code.html` | Editorial/publication listing. |
| `education_leadership_desktop/code.html`, `education_leadership_mobile/code.html` | M2E, ONAPE, ONIC-T/ENSTP narrative. |
| `contact_desktop/code.html`, `contact_mobile/code.html` | Contact form and direct coordinates. |
| `783375306_1040982542136390_7136935934692_6332c4.png/screen.png` | M2E École Polytechnique banner image. |

The export does **not** include an admin/CMS design. The existing admin interface therefore remains the only admin reference.

Two other image sets are present but are not Stitch references for Mpy:

- `DOCS/Design/Template.png` — previous-owner light portfolio mockup.
- `DOCS/Design/Admin.png` — previous-owner admin screenshot.
- `DOCS/Design/Untitled (2).png` — current dark navy public pages.

---

## 2. Design identity comparison

### 2.1 Existing implementation

| Token | Value |
|---|---|
| Navy | `#051020` |
| Secondary navy | `#0A192F` |
| Dark background | `#030A14` |
| Gold | `#C5A059` |
| Light gold | `#E2C485` |
| Dark gold | `#A3803D` |
| Heading font | Georgia (serif) |
| Body font | Geist Variable / Helvetica Neue fallback |
| Corners | Mostly square (`0`) |
| Cards | Dark navy surfaces, 1px borders, gold hover accents, geometric corner lines |
| Motion | Motion entrance/scale, slow image transitions, gold hover states |
| Overall feel | Dark, executive, navy-and-gold, architectural |

### 2.2 Stitch reference

| Token | Value |
|---|---|
| Deep Midnight Navy | `#14283D` |
| Architectural Blue | `#315B79` |
| Warm Ivory | `#F7F5F0` |
| Pure White | `#FFFFFF` |
| Charcoal | `#252B32` |
| Muted Bronze | `#A88961` |
| Light Grey | `#E8E7E2` |
| Heading font | Playfair Display |
| Body font | Inter |
| Corners | `0`–`6px`, mostly `2px`–`4px` |
| Cards | White/ivory surfaces, 1px hairline borders, no shadows |
| Motion | Restrained 150ms/280ms state and surface transitions |
| Overall feel | Light, editorial, print-inspired, architectural monograph |

The palettes are fundamentally different. The directive is explicit: preserve the existing navy-and-gold identity and make only small improvements. The Stitch light palette is therefore a **rejected wholesale change**, not a target to copy.

---

## 3. Classification key

| Class | Meaning |
|---|---|
| **A** | Keep existing implementation. |
| **B** | Adopt a small Stitch improvement. |
| **C** | Reject because it would unnecessarily change the existing design. |
| **D** | Requires clarification or approval. |

---

## 4. Difference register

### D01 — Colour system

- **Current:** Navy/gold dark palette.
- **Stitch:** Warm ivory/white canvas with architectural blue and muted bronze.
- **Classification: C.**
- **Decision:** Keep existing navy/gold tokens. Do not introduce the Stitch light palette, architectural blue as a primary colour, glassmorphism or gradients. Small accessibility/focus-state improvements may use existing gold/navy tokens.

### D02 — Typography family

- **Current:** Georgia headings, Geist Variable body. The Google Fonts `@import` in `src/index.css` requests Helvetica Neue and Georgia, which are not Google Fonts families, so it does not deliver them.
- **Stitch:** Playfair Display headings, Inter body.
- **Classification: B.**
- **Decision:** Adopt **Playfair Display for display/headings only**, preserving the existing serif role and the existing body face (Geist). Remove the invalid font import. Do not adopt Inter for body copy, because Geist is already bundled and the change would not improve the existing identity.
- **Justification:** The current heading font is a system fallback; Playfair Display restores a deliberate editorial serif hierarchy and is the most transferable Stitch improvement without changing the palette.

### D03 — Type scale and hierarchy

- **Current:** Hero up to `72px`, section headings `4xl`–`6xl`, uppercase eyebrow labels at `10px` with wide tracking.
- **Stitch:** Display `56px`, headline `44/36/28/22px`, labels `11`–`14px`.
- **Classification: A.**
- **Decision:** Keep the existing dramatic scale. The existing eyebrow/tracking convention already matches Stitch's editorial metadata treatment. No global type-scale rewrite.

### D04 — Spacing and grid

- **Current:** `max-w-7xl`, `px-6 lg:px-12`, `py-20 lg:py-32`, 12-column-feeling splits.
- **Stitch:** `max-w-7xl`, `24px` page gutter, `48/64/96px` section spacing, 12-column editorial grid.
- **Classification: A.**
- **Decision:** The implementations are already structurally aligned. No layout rewrite.

### D05 — Navbar

- **Current:** Fixed dark navy header, uppercase nav, gold active underline, social icons, mobile dropdown.
- **Stitch:** Sticky light header with `MB` monogram, name + location lockup, uppercase nav, bronze active underline, mobile toggle.
- **Classification: B for the name/location lockup and accessibility; C for the light header.**
- **Decision:** Keep the dark header and uppercase nav. Adopt a name/location lockup in the identity phase. Improve mobile accessibility (`aria-expanded`, `aria-controls`, Escape close, scroll lock) without redesigning the menu. Replace the `BN2 SMART` logo/link in Phase 3.

### D06 — Hero section

- **Current:** Seven/five split, large serif name, gold italic second line, portrait with geometric offset frame and floating expertise card.
- **Stitch:** Seven/five split, editorial statement headline, primary/secondary buttons, portrait placeholder frame, location/social row.
- **Classification: A for structure; B for the professional descriptor; D for the specific claims.**
- **Decision:** Keep the existing hero composition. It is already close to the Stitch editorial split and is more distinctive. Add only a concise professional descriptor (Civil Engineer · Entrepreneur · Education Leader) after verification/approval. Do not add the Stitch registration number, portrait placeholder labels or location row without Mpy's confirmed data.

### D07 — Profile image presentation

- **Current:** `340 × 480` portrait, gold offset frame, gradient overlay, floating expertise card.
- **Stitch:** `4:5` portrait frame with caption, registration chip and CMS media-slot labels.
- **Classification: A for the frame; D for the caption/registration content.**
- **Decision:** Keep the existing frame. Do not add registration or location captions until verified. Replace the actual portrait only when Mpy supplies an approved asset.

### D08 — Cards and content sections

- **Current:** Dark navy cards, square corners, 1px borders, gold hover lines, icon + title + description.
- **Stitch:** White cards, `2px` radius, hairline borders, numbered focus-area cards, no shadows.
- **Classification: C for the light card treatment; B for numbered section indices.**
- **Decision:** Keep the dark cards. Adopt small numeric indices (`01`, `02`, `03`) in service/expertise cards to strengthen the editorial hierarchy. Do not introduce white cards or large rounded corners.

### D09 — Buttons

- **Current:** Gold primary with a soft gold shadow, outline and ghost variants, sharp corners, uppercase tracked labels.
- **Stitch:** Navy primary, white/outline secondary, `2px` radius, no shadow.
- **Classification: A for the gold primary; B for focus-visible and transition consistency.**
- **Decision:** Keep the gold primary identity. Add a visible keyboard focus ring and a consistent 150ms ease-out transition. Do not change the primary colour to architectural blue.

### D10 — Form controls

- **Current:** Underline inputs on navy, gold focus border, no explicit error styling.
- **Stitch:** Bordered light inputs with focus ring.
- **Classification: A for the underline treatment; B for accessibility and error states.**
- **Decision:** Keep the underline style. Add `focus-visible` rings, `aria-invalid`/error messaging and a clear disabled/submitting state. No light-form redesign.

### D11 — Footer

- **Current:** Four-column dark footer with brand, navigation, contact and social/signature columns; legal links are placeholders.
- **Stitch:** Minimal dark footer with descriptor, navigation, back-to-top and social text links.
- **Classification: A for the structure; B for the descriptor and back-to-top; D for legal pages.**
- **Decision:** Keep the four-column footer. Add a concise professional descriptor line and a back-to-top control. Replace the signature and copyright in Phase 3. Do not invent legal pages; either create real pages later or remove the placeholder links.

### D12 — Responsive layout and mobile navigation

- **Current:** Tailwind responsive grid, mobile dropdown menu.
- **Stitch:** Full-screen mobile navigation panel with a toggle and focus-visible states.
- **Classification: A for the dropdown pattern; B for accessibility.**
- **Decision:** Keep the dropdown. Add scroll lock, Escape-to-close, focus management and correct ARIA. Do not replace it with a full-screen takeover.

### D13 — Admin dashboard consistency

- **Current:** Sidebar admin with light/dark mode, cards, activity feed and a hardcoded "Trafic & Interactions" chart.
- **Stitch:** No admin screens.
- **Classification: A for the layout; B for token/typography consistency; C for copying the public light theme into admin.**
- **Decision:** Keep the admin layout. Align admin headings with the restored heading font. Replace the fake chart data with an honest empty/real-data state; do not present invented traffic as real. No Stitch admin redesign is possible because no admin reference exists.

### D14 — Colours, borders, shadows and icon usage

- **Current:** Gold accents, 1px white/navy hairlines, occasional navy shadows, Lucide icons.
- **Stitch:** Bronze hairlines, no shadows, Material Symbols.
- **Classification: A for Lucide and gold accents; C for Material Symbols and shadow removal.**
- **Decision:** Keep Lucide and the existing border/shadow language. Standardise 1px hairlines where new elements are added. Do not add an icon font or replace the icon set.

### D15 — Motion and micro-interactions

- **Current:** Motion entrance/scale, slow image zoom/grayscale transitions, gold hover states.
- **Stitch:** 150ms state changes, 280ms surface enters, reduced-motion support.
- **Classification: A for the existing motion identity; B for `prefers-reduced-motion`.**
- **Decision:** Keep the existing animation language. Add `prefers-reduced-motion` handling so the site is accessible without removing the identity.

### D16 — Section indices and eyebrow labels

- **Current:** Uppercase gold eyebrows with a short gold rule.
- **Stitch:** Uppercase bronze eyebrows with numbered section indices (`01 — Focus Area`).
- **Classification: B.**
- **Decision:** Adopt numeric indices in repeated service/expertise cards and selected section headers. Keep the gold rule and existing tracking.

### D17 — Page structure

- **Current routes:** Home, About, Portfolio, Blog, Services, Contact, plus detail pages.
- **Stitch concepts:** Home, About, Experience, Projects, Expertise, Insights, Education & Leadership, Contact.
- **Classification: C.**
- **Decision:** Do not add five new top-level routes. The existing architecture and navigation must remain recognisable. Map Stitch content into existing pages: Experience/Timeline → About; Projects → Portfolio; Expertise → Services; Insights → Blog/Publications; Education & Leadership → About/Services sections.

### D18 — Content claims in the Stitch export

- **Stitch content includes:** ONIC-T registration `0028 IC-ONIC-T/2022`, ENSTP Chad, further study in Conakry and Marseille, Founder & Promoter of M2E École Polytechnique, `Secretary-General (Reported)`, Hope Givers Conference Center in Koubri, ONAPE collaboration, M2E/MeeGoPad collaboration, N'Djamena location, Africa/France/China scope.
- **Classification: D.**
- **Decision:** These are research leads, not approved publication facts. Each claim needs a primary or reliable independent source, exact wording, dates and Mpy's approval before it appears publicly. Do not copy the Stitch copy into the site as if it were verified.

### D19 — Contact details and social links

- **Stitch:** Uses placeholders such as `#linkedin`, `#x-profile`, `name@organization.org`.
- **Current:** CMS-driven contact/social fields, with previous-owner fallbacks in code.
- **Classification: D.**
- **Decision:** Require Mpy's official email, phone, location and social URLs. Replace previous-owner fallbacks with empty states until supplied. Do not invent contact details.

### D20 — Visual identity of the public site

- **Stitch:** A light editorial monograph.
- **Current:** A dark navy/gold executive portfolio.
- **Classification: C.**
- **Decision:** The public site must remain recognisably the same product. The migration adopts typography, numbering and accessibility details, not the Stitch theme.

---

## 5. Summary of decisions

| Class | Count | Items |
|---|---|---|
| A — Keep existing | 7 | D03 type scale, D04 spacing/grid, D06 hero structure, D07 portrait frame, D09 gold primary, D10 underline forms, D11 footer structure, D12 dropdown, D13 admin layout, D14 Lucide/gold, D15 motion identity |
| B — Small improvement | 7 | D02 heading font, D05 navbar lockup + mobile ARIA, D08 numbered cards, D09 focus/transition, D10 form accessibility, D11 descriptor + back-to-top, D12 mobile accessibility, D13 admin honesty/typography, D15 reduced motion, D16 section indices |
| C — Reject | 5 | D01 light palette, D05 light header, D08 white cards, D13 light admin, D14 Material Symbols, D17 new route structure, D20 theme replacement |
| D — Clarification | 3 | D06/D07 professional descriptor and portrait captions, D18 content claims, D19 contact/social details |

Some rows contain more than one classification because a single area can have both a keep/reject decision and a small adoptable detail. The implementation plan below lists only the B items that will actually be changed.

---

## 6. Phase 1 implementation plan (small, identity-preserving)

These changes are deliberately narrow. They do not alter the page structure, palette, card language, route set or CMS.

### 6.1 Typography restoration and refinement

**Files:** `src/index.css`

- Remove the invalid Google Fonts import for Helvetica Neue/Georgia.
- Load **Playfair Display** for display/headings and keep the bundled Geist body face.
- Set `--font-serif` to `'Playfair Display', Georgia, ...` so fallbacks remain graceful.
- Keep all existing sizes, weights, tracking and line-height utilities.

**Why:** Restores a deliberate editorial serif and aligns the heading hierarchy with the Stitch reference without changing the body face or layout.

### 6.2 Focus and motion accessibility

**Files:** `src/index.css`, `src/components/ui/Button.tsx`

- Add a visible `:focus-visible` outline using the existing gold token.
- Add `@media (prefers-reduced-motion: reduce)` handling for smooth scrolling and transitions.
- Normalise button transitions to 150ms ease-out.

**Why:** Stitch specifies focus-visible states and reduced-motion support. This is an accessibility improvement, not a visual redesign.

### 6.3 Mobile navigation accessibility

**Files:** `src/components/layout/Navbar.tsx`

- Add `aria-expanded`, `aria-controls` and an accessible label to the menu button.
- Close the menu on Escape.
- Lock body scroll while the mobile menu is open.
- Ensure the menu is keyboard reachable.

**Why:** The existing dropdown stays; only its behaviour becomes safer and more accessible.

### 6.4 Editorial numbering in repeated cards

**Files:** `src/pages/Home.tsx`, `src/pages/Services.tsx`

- Add `01`, `02`, `03` indices to the home service cards.
- Add two-digit indices to the services list.
- Keep the existing gold accents, dark cards and typography.

**Why:** This is the clearest small Stitch detail that transfers to the existing dark identity.

### 6.5 Footer descriptor and back-to-top

**Files:** `src/components/layout/Footer.tsx`

- Add a concise professional descriptor line under the brand.
- Add a keyboard-accessible "Back to top" control.
- Keep the four-column layout and existing contact/social structure.
- Replace previous-owner signature/copyright in Phase 3, not Phase 1.

**Why:** Small editorial improvement from Stitch; no structural change.

### 6.6 Admin honesty and consistency

**Files:** `src/components/admin/Dashboard.tsx`

- Replace the hardcoded "Trafic & Interactions" chart with an honest empty state or clearly labelled illustrative placeholder until real analytics are connected.
- Keep the admin layout and dark mode.
- Align admin page headings with the restored heading font through the global `h1`–`h6` rule.

**Why:** The current chart presents invented traffic numbers as if they were real. This is a trust and accuracy fix, not a redesign.

### 6.7 Not changed in Phase 1

- No palette changes.
- No route additions or removals.
- No replacement of cards, buttons, forms, navbar or footer structure.
- No new decorative sections.
- No content claims.
- No previous-owner name replacement yet (Phase 3).
- No security or infrastructure changes yet (Phase 2).

---

## 7. Items requiring Mpy's approval or data

The following cannot be implemented safely from the Stitch export alone:

1. Approved professional descriptor and positioning sentence.
2. Approved portrait and hero photograph (4:5 or similar).
3. Confirmed ONIC-T registration number and wording.
4. Confirmed ENSTP, Conakry and Marseille education details and dates.
5. Confirmed M2E / Groupe M2E role title and dates.
6. Confirmed ONAPE, MeeGoPad and Hope Givers references, including whether they may be published.
7. Approved email, phone, location and social URLs.
8. Approved domain and SEO description.
9. Approved CV and publication files.
10. Permission to use the M2E banner in `screen.png`.

Until these are supplied, the site must use neutral empty states rather than Stitch copy or previous-owner content.

---

## 8. Phase 1 outcome

The Stitch reference is suitable for small editorial and accessibility improvements only. The existing navy-and-gold design remains the primary visual identity. The most defensible changes are:

- Playfair Display headings with the existing body face.
- Gold focus-visible states and reduced-motion support.
- Numbered editorial card indices.
- A professional descriptor and back-to-top control in the footer.
- Accessible mobile navigation.
- Honest admin analytics state.

No wholesale Stitch adoption is proposed.
