# Content Migration Inventory

The table below uses verified source locations. “Firestore/CMS” means a live value could not be inspected without credentials.

| Existing item | Current location | Action | New information required |
|---|---|---|---|
| Owner's full name | `index.html`; `src/App.tsx`; `src/pages/Home.tsx`; `src/pages/About.tsx`; `src/pages/Contact.tsx`; `src/pages/Portfolio.tsx`; `src/pages/Blog.tsx`; `src/components/SEO.tsx`; `src/components/layout/Footer.tsx`; `src/components/admin/Settings.tsx`; README and DOCS | Replace | Mpy Nangkere Bertrand |
| Platform name/ID | `src/config/platform.ts`: `portfolio-narcisse`, `Portfolio B. Narbe Narcisse` | Rename/update only after migration approval | New platform ID and display name |
| Professional title/headline | `src/pages/Home.tsx` hero; CMS `homepage/{platformId}` | Replace/verify | Verified Civil Engineer / Entrepreneur / Education Leader positioning |
| Biography | Hardcoded home/about fallbacks; CMS `about/{platformId}` | Replace | Authenticated biography |
| About portrait | CMS `about.profileImage`; `src/assets/images/home_portrait_1781651811685.jpg` may be generic/fallback | Replace | Authentic portrait |
| Hero portrait | CMS `homepage.hero.image`; local files under `src/assets/images/` | Replace | Authentic portrait |
| Signature | CMS `about.signatureText/signatureImage`; hardcoded `B. Narbe Narcisse` in public components | Replace/remove | Approved signature or remove signature block |
| Logo | CMS `settings.logo`; navbar/footer fallbacks `BN2 SMART` | Replace | New logo or remove brand mark |
| Website domain | `src/components/SEO.tsx` fallback `https://bnnnasser.com`; index metadata | Replace | New domain and canonical URL strategy |
| External BN2 link | `src/components/layout/Navbar.tsx`: `https://bn2smart.com` | Replace/remove | New organization or portfolio URL |
| Previous email | `.env.example`; `api/index.ts`; `src/hooks/useAuth.ts`; README/DOCS | Replace | New owner email |
| Contact details | CMS `contact_page/{platformId}` | Replace | Address, phone, email |
| Social links | CMS `social_links`; `src/components/admin/Settings.tsx` | Replace | New verified profiles |
| Google Analytics | CMS settings; `src/App.tsx`; `.env.example` | Replace or remove | New GA measurement ID |
| CV | CMS `settings/cv`; Cloudinary `Documents/CV` | Replace | Approved PDF CV |
| Favicon | `index.html` no favicon configured | Add/update | New favicon if desired |
| Open Graph image | `src/components/SEO.tsx` uses CMS logo | Replace | New social-sharing image |
| Home statistics | Hardcoded fallback; CMS `homepage.statistics` | Replace/remove | Verified achievements and counts |
| Timeline | CMS `timeline` and admin fallbacks | Replace | Verified roles, dates, organizations, results |
| Skills | CMS `skills` and `languages` | Replace | Verified skills and languages |
| Services | CMS `services/{platformId}` | Replace | Civil engineering, education, consultancy, training and collaboration scope |
| Projects | CMS `projects` plus hardcoded fallback/Unsplash entries | Replace | Verified project names, dates, clients, outcomes, images |
| Blog/articles | CMS `articles` plus `src/config/defaultArticles.ts` | Replace/remove | Authentic articles and categories |
| Publications | CMS `publications/{platformId}` | Replace | Verified papers, reports, books, conference publications |
| Footer copyright | `src/components/layout/Footer.tsx` dynamic settings fallback | Replace | New owner name and legal footer |
| Default administrator | Auth plus `users` documents; previous-owner hardcoded email | Reconfigure | New Firebase admin account and role |
| Firebase configuration | `src/config/firebase.ts`/environment | Replace/review | New project values if independent project is chosen |
| Cloudinary account/preset | Environment variables/upload folders | Replace/review | New account/cloud name/preset and upload folders |
| Resend sender/recipient | `api/index.ts` | Replace | Verified sender domain and recipient |
| Website metadata | `index.html` and CMS settings | Replace | New title, description, keywords, author |
| Sitemap | `public/sitemap.xml` | Update | New canonical domain/routes |
| Robots | `public/robots.txt` | Review | Deployment policy |

## Local image assets

Verified local files:

- `src/assets/images/about_corporate_1781651825361.jpg`
- `src/assets/images/corporate_man_1781651849820.jpg`
- `src/assets/images/corporate_woman_1781651836421.jpg`
- `src/assets/images/home_portrait_1781651811685.jpg`

Their origin/ownership and whether they are used by live CMS values cannot be established from filenames alone. They must be treated as previous/template assets until provenance is verified.

## Default/demo content

`src/config/defaultArticles.ts`, `src/pages/Portfolio.tsx`, `src/pages/ProjectDetail.tsx`, `src/pages/ArticleDetail.tsx`, and seed actions in `src/components/admin/Dashboard.tsx` contain fallback or demo information. This content is not evidence of actual experience and must not be published as Mpy Nangkere Bertrand's work.
