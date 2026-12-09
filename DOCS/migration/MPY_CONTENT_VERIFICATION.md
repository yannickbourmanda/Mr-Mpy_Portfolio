# Mpy Nangkere Bertrand — Content Verification Ledger

**Phase:** 5 — CMS integration and publication verification
**Baseline commit:** `c6381f5`
**Verification date:** 2026-12-09 / 2026-12-10
**Status of this document:** working record. It is the reference for what may be published on the public site.

---

## 1. Why this document exists

Phase 3 established a rule: only Mpy Nangkere Bertrand's name was considered verified, and every other claim was withheld. Phase 4 re-tested that rule against independent public sources before importing any Stitch content.

Stitch screens, AI summaries and the previous site are **not** evidence. A claim is only publishable when it is:

1. attributed to Mpy Nangkere Bertrand by name, and
2. stated by an identifiable independent publisher, and
3. precise about the relationship (role, organisation, date).

Anything else stays out of the public UI, even if it appears in the Stitch design set.

---

## 2. Evidence sources

| ID | Publisher | Title | Date | URL | Type |
|----|-----------|-------|------|-----|------|
| **S1** | Tchadinfos (Aristide Nguemadji) | *ENSTP : une conférence-débat sur les solutions au chômage des jeunes ingénieurs* | 2025-09-14 (event 2025-09-13) | `https://tchadinfos.com/2025/09/14/enstp-une-conference-debat-sur-les-solutions-au-chomage-des-jeunes-ingenieurs/` | Independent national press |
| **S2** | Tchadinfos (La rédaction) | *TEDxMoursal : des idées pour relever les défis communs* | 2025-02-22 (event 2025-02-21) | `https://tchadinfos.com/2025/02/22/tedxmoursal-des-idees-pour-relever-les-defis-communs/` | Independent national press |
| **S3** | Burkina24 (Jules Kabore) | *Koubri : Le coach Simon Ouédraogo pose la première pierre du Hope Givers Conference Center* | 2026-03-29 | `https://burkina24.com/2026/03/29/koubri-le-coach-simon-ouedraogo-pose-la-premiere-pierre-du-hope-givers-conference-center/` | Independent regional press |

Corroboration only (no new facts): Tchadinfos site search for `Mpy Nangkere` and `Nangkere` returns exactly S1 and S2.

Search channels that produced **no** result and therefore cannot support any claim:

- Google News exact search `"Mpy Nangkere Bertrand"` — zero items.
- Google News `"Mpy Nangkere"` — zero items.
- French Wikipedia search — zero hits.
- Google News `MeeGoPad` — unrelated consumer hardware only, no link to Mpy.
- Google News `"M2E Polytechnique"` / `ONAPE + M2E` — no article naming Mpy.
- Alwihda search — HTTP 403, not usable.

---

## 3. Claim ledger

Legend: **✅ Verified** = publishable as written · **🟡 Partial** = only a narrower wording is supported · **❌ Unverified** = do not publish · **⛔ Blocked** = requires owner document/permission.

### 3.1 Identity

| # | Claim (as used by Stitch / prior site) | Evidence | Status | Publishable wording |
|---|----------------------------------------|----------|--------|---------------------|
| I-1 | Name is *Mpy Nangkere Bertrand* | S1 "M. Mpy Nangkere"; S2 "Bertrand Mpy Nangkere"; S3 "Mpy Nangkere" | 🟡 Partial | Both orders appear in public sources. The site may keep the brand order **Mpy Nangkere Bertrand**; the attested full form is **Bertrand Mpy Nangkere**. |
| I-2 | Chadian civil engineer | S1 calls him "ingénieur"; does not use "ingénieur civil" | 🟡 Partial | **Ingénieur** is publishable. **Ingénieur civil** is not attested; do not publish until the ONIC-T registration is supplied. |
| I-3 | Entrepreneur | S1 "ingénieur, entrepreneur et fondateur…" | ✅ Verified | "Ingénieur et entrepreneur." |
| I-4 | Based in N'Djamena, Chad | S1 places the event at ENSTP de N'Djaména and describes him as teaching there | 🟡 Partial | "Intervient à N'Djaména" is defensible; "based in" / "résidant à" is not explicitly stated. |
| I-5 | Chadian nationality | Implied by context only | ❌ Unverified | Do not publish a nationality claim. |

### 3.2 Roles and organisations

| # | Claim | Evidence | Status | Publishable wording |
|---|-------|----------|--------|---------------------|
| R-1 | Founder of École Polytechnique du Tchad (M2E) | S1: "M. Mpy Nangkere, ingénieur, entrepreneur et fondateur de l'École Polytechnique du Tchad (M2E)" | ✅ Verified | "Fondateur de l'École Polytechnique du Tchad (M2E)." |
| R-2 | Director of M2E Polytechnique | S3: "l'entreprise tchadienne M2E Polytechnique dirigée par Mpy Nangkere" | ✅ Verified | "Dirige M2E Polytechnique." |
| R-3 | Teacher at ENSTP | S1: "Enseignant aujourd'hui à l'ENSTP, il a encouragé les étudiants…" | ✅ Verified | "Enseignant à l'ENSTP." |
| R-4 | TEDxMoursal speaker ("Xpeaker") | S2 lists "Bertrand Mpy Nangkere" among the 16 "orateurs, appelés « Xpeakers »" | ✅ Verified | "Intervenant TEDxMoursal (édition 2025)." |
| R-5 | Panelist, ENSTP conference on graduate unemployment | S1: "Le panel était composé de deux intervenants de renom : M. Mpy Nangkere … et M. Brahim Guihini Dadi" | ✅ Verified | "Intervenant à la conférence-débat de l'ENSTP sur l'emploi des jeunes ingénieurs (septembre 2025)." |
| R-6 | Construction of Hope Givers Conference Center (Koubri, Burkina Faso) by M2E under his direction | S3: "La construction, confiée à l'entreprise tchadienne M2E Polytechnique dirigée par Mpy Nangkere…" | ✅ Verified | "M2E Polytechnique conduit la construction du Hope Givers Conference Center à Koubri (Burkina Faso), première pierre posée le 29 mars 2026." |
| R-7 | Secretary-General of ONIC-T | Not stated in S1. S1 only mentions ONIC-T representatives, "dont son président". | ❌ Unverified | Do not publish. |
| R-8 | ONIC-T member / registered engineer `0028 IC-ONIC-T/2022` | No source found | ❌ Unverified | Do not publish until the registration certificate is supplied. |
| R-9 | ONAPE collaboration / partnership | No source naming Mpy; only an adjacent "Lire aussi" link about ONAPE and employers | ❌ Unverified | Do not publish. |
| R-10 | MeeGoPad involvement | No source found | ❌ Unverified | Do not publish. |

### 3.3 Education and training

| # | Claim | Evidence | Status | Publishable wording |
|---|-------|----------|--------|---------------------|
| E-1 | Graduate of ENSTP | S1 only says he currently teaches at ENSTP; no degree is stated | ❌ Unverified | Do not publish. |
| E-2 | Training in Conakry (Guinea) | No source | ❌ Unverified | Do not publish. |
| E-3 | Training in Marseille (France) | No source | ❌ Unverified | Do not publish. |
| E-4 | Degree title, graduation year, honours | No source | ❌ Unverified | Do not publish. |

### 3.4 Geography and mobility

| # | Claim | Evidence | Status | Publishable wording |
|---|-------|----------|--------|---------------------|
| G-1 | France | No source | ❌ Unverified | Do not publish. |
| G-2 | China | No source | ❌ Unverified | Do not publish. |
| G-3 | Burkina Faso | S3 confirms a project executed there, not residence or nationality | 🟡 Partial | "Projet conduit au Burkina Faso" only. |
| G-4 | Pan-African scope | S3 describes the client's ambition, not Mpy's | ❌ Unverified | Do not publish as a personal claim. |

### 3.5 Projects, metrics, social proof

| # | Claim | Evidence | Status | Publishable wording |
|---|-------|----------|--------|---------------------|
| P-1 | Named portfolio projects with dates, budgets, clients | No source beyond R-6 | ❌ Unverified | Only R-6 may be described; no budget, no client quote. |
| P-2 | Statistics such as "X projects", "Y years", "Z students" | No source | ❌ Unverified | Keep the Home statistics band hidden until figures are supplied and sourced. |
| P-3 | Client names, testimonials, logos | No source | ⛔ Blocked | Requires written client authorisation. |
| P-4 | Publications list | No verifiable bibliography found | ❌ Unverified | Do not publish a publications list. |
| P-5 | Awards / distinctions | No source | ❌ Unverified | Do not publish. |

### 3.6 Contact and assets

| # | Item | Status | Note |
|---|------|--------|------|
| C-1 | Email address | ⛔ Blocked | Owner must supply and confirm. |
| C-2 | Phone number | ⛔ Blocked | Owner must supply and confirm. |
| C-3 | Postal address | ⛔ Blocked | Owner must supply and confirm. |
| C-4 | LinkedIn / X / Facebook / WhatsApp / Instagram URLs | ⛔ Blocked | Owner must supply and confirm. |
| C-5 | Portrait photograph | ⛔ Blocked | Owner asset; the four local JPGs are unrelated stock images. |
| C-6 | Logo | ⛔ Blocked | Owner asset. Current text wordmark is a safe fallback. |
| C-7 | Signature image / text | ⛔ Blocked | Text signature currently falls back to the name. |
| C-8 | CV (PDF) | ⛔ Blocked | Owner asset; button stays hidden until a URL exists. |
| C-9 | Domain name | ⛔ Blocked | Owner decision. |

---

## 4. What Phase 4 publishes

Only the following statements are cleared for public display. Source evidence and publication wording are documented in this register; event/project CMS records retain their source URLs.

1. Ingénieur et entrepreneur.
2. Fondateur de l'École Polytechnique du Tchad (M2E).
3. Dirige M2E Polytechnique.
4. Enseignant à l'ENSTP.
5. Intervenant TEDxMoursal (2025).
6. Intervenant à la conférence-débat ENSTP sur l'emploi des jeunes ingénieurs (septembre 2025).
7. M2E Polytechnique conduit la construction du Hope Givers Conference Center à Koubri (Burkina Faso), première pierre le 29 mars 2026.

Everything else remains an honest empty state.

> **Important nuance on R-6:** the source establishes that M2E Polytechnique is the contractor and that Mpy Nangkere directs M2E. It does not state a personal title on the Hope Givers project. Publish the project fact at organisation level, not as "Mpy built it personally".

---

## 5. Publication policy encoded in the UI

- **CMS-first:** every fact above is stored in Firestore and read by the page. No biography is hardcoded.
- **Empty by default:** when a collection is empty, the page renders `EmptyState` with a neutral message. It never fills gaps with Stitch copy.
- **Statistics hidden:** the Home statistics band renders only when `homepage.statistics` contains entries.
- **Contact channels hidden:** address, phone, email and social icons render only when present.
- **CV hidden:** the CV button appears only when `settings/cv.url` exists.
- **Portrait fallback:** a labelled "Portrait à venir" frame replaces a missing image.

---

## 6. Open verification tasks (owner action)

To promote the blocked claims, the owner must supply one of:

| Claim | Acceptable evidence |
|-------|---------------------|
| Ingénieur civil + ONIC-T registration | ONIC-T certificate showing name and `0028 IC-ONIC-T/2022` |
| ONIC-T Secretary-General | ONIC-T letter, official gazette, or press naming him |
| ENSTP degree | Diploma or ENSTP attestation |
| Conakry / Marseille training | Certificates or transcripts |
| ONAPE collaboration | Signed convention or ONAPE publication |
| MeeGoPad | Company register or product page naming him |
| Projects / metrics | Client attestations, contracts, or signed project sheets |
| Contact details / socials | Direct confirmation from the owner |
| Portrait / logo / signature / CV | Original files with usage rights |

Until then, the site is technically complete but intentionally sparse.

---

## 7. Phase 5 content-source and publication review

The Phase 5 review compared every factual statement in `src/content/mpyContent.ts` with S1–S3 above. The source remains deliberately limited:

| Content | Decision |
|---------|----------|
| Identity and M2E roles | Keep only “ingénieur”, “entrepreneur”, founder/director of M2E, and teacher at ENSTP. “Civil engineer”, nationality, residence, degree, ONIC-T and other unsupported affiliations remain excluded. |
| ENSTP and TEDxMoursal engagements | Keep the September 2025 ENSTP panel and February 2025 TEDxMoursal speaking engagement, with event dates and source URLs. Do not infer a continuing role from a one-day event. |
| Hope Givers Conference Center | Keep `published` because S3 explicitly says construction was entrusted to M2E Polytechnique, directed by Mpy. The description attributes the construction to M2E; it does not claim Mpy personally performed the construction. No client, budget, outcome or extra relationship is inferred. |
| Expertise, focus areas, skills, languages, publications | Empty. No descriptions, proficiency levels, client work or bibliography have been invented. |
| Contact and social details | Empty until supplied by the owner. The contact page uses a neutral form invitation only. |
| Editorial proposals | All four remain `Brouillon`, have a blank author, contain only a topic-proposal notice, and have no artificial historical creation date. The draft state and text explicitly avoid implying Mpy wrote or approved them. |

`MPY_IDENTITY` uses the ledger's narrower “ingénieur” wording. The ENSTP acronym is used without asserting an unsupported expanded institutional name. No ONIC-T registration, secretary-general title, ONAPE relationship, education history, MeeGoPad connection, or other unsupported professional title is present in the seed content.

The project is published in the CMS seed source, but public project pages now read Firestore and require both the Mpy platform ID and explicit `published` status. Unpublishing the CMS record removes it from public listings and blocks its detail URL; no local project fallback bypasses that control.

## 8. Phase 5 change log

| Date | Change |
|------|--------|
| 2026-12-10 | Rechecked the source against S1–S3; retained Hope Givers at M2E organisation level; removed author attribution and synthetic dates from all four unpublished editorial proposals; recorded exact public status requirements. |

## 9. Earlier change log

| Date | Change |
|------|--------|
| 2026-12-09 | Initial ledger; S1–S3 fetched and quoted. |
| 2026-12-10 | Publication wording fixed; R-6 scoped to organisation level; UI empties documented. |
