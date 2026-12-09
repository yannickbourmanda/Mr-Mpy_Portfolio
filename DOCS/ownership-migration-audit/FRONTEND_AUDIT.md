# Frontend Audit

## Public routes

| Page | File | Components used | Current functionality | Migration relevance |
|---|---|---|---|---|
| `/` | `src/pages/Home.tsx` | `Layout`, `SEO`, `Section`, `Button`, motion | Firestore homepage, services, and projects; fallbacks; statistics; animation | Replace hardcoded name, description, expertise, portrait, statistics, and BN2 branding |
| `/a-propos` | `src/pages/About.tsx` | `Section`, `SectionHeader`, `CVModal`, `Button` | Firestore about, CV, timeline, skills, languages | Replace biography, title, signature, portrait, timeline, skills, languages, CV |
| `/portfolio` | `src/pages/Portfolio.tsx` | `Section`, `SEO` | Search/filter, Firestore projects, fallback Unsplash projects | Replace fallback project content and stored projects |
| `/portfolio/:id` | `src/pages/ProjectDetail.tsx` | `SEO`, detail layout | Firestore document lookup with fallback project objects | Verify and replace stored/fallback project content |
| `/blog` | `src/pages/Blog.tsx` | `Section`, `SEO`, default articles | Search/filter, Firestore articles, built-in fallback articles | Replace or remove previous-owner article content |
| `/blog/:id` | `src/pages/ArticleDetail.tsx` | `SEO`, article detail layout | Firestore document lookup with fallback articles | Verify every fallback/detail article |
| `/services` | `src/pages/Services.tsx` | `Section`, `SectionHeader` | Firestore services/publications | Replace services and publications |
| `/publications/:id` | `src/pages/PublicationDetail.tsx` | Detail layout | Firestore publication lookup | Replace publication data/assets |
| `/contact` | `src/pages/Contact.tsx` | `Section`, `Button`, SEO | Firestore contact/social data, local spam checks, Firestore message storage, optional API email | Replace contact details and social links; harden validation |

## Admin routes

The admin panel is at `/admin` and is protected in `src/components/layout/ProtectedLayout.tsx` by Firebase auth plus `users/{uid}.role === 'admin'`.

| Route | Implementation |
|---|---|
| `/admin/setup` | Public account setup |
| `/admin/login` | Firebase email/password login |
| `/admin` | Dashboard counts and seed actions |
| `/admin/home` | Homepage CMS |
| `/admin/about` | Biography, timeline, skills, languages |
| `/admin/services` | Service CRUD |
| `/admin/publications` | Publication CRUD |
| `/admin/portfolio` | Project CRUD/categories |
| `/admin/blog` | Article/category CRUD |
| `/admin/contact-page` | Contact details/social links |
| `/admin/footer` | Footer and social settings |
| `/admin/media` | Cloudinary/Firebase media library |
| `/admin/messages` | Contact message management |
| `/admin/settings` | Site title, SEO, logo, social links, GA, admin email |
| `/admin/activities` | Activity tracking |
| `/admin/users` | Approve/delete users and assign roles |

## Layout

- Fixed desktop/mobile navbar in `src/components/layout/Navbar.tsx`.
- Footer in `src/components/layout/Footer.tsx`.
- Public layout wraps each route in `src/components/layout/Layout.tsx`.
- Admin sidebar layout is in `src/components/layout/ProtectedLayout.tsx`.

## Design system

The implementation uses Tailwind CSS 4 with custom theme tokens from `src/index.css`.

- Navy: `#051020`
- Navy light: `#0A192F`
- Navy dark: `#030a14`
- Gold: `#C5A059`
- Gold light: `#E2C485`
- Gold dark: `#A3803D`
- Heading font: Georgia, with Geist Variable used by the Tailwind inline font theme
- Sans font: Helvetica Neue / Arial / Geist Variable
- Default radius: `0.625rem`
- Desktop breakpoints follow Tailwind conventions and component-specific `lg`, `md`, `sm` classes.
- Cards use dark navy surfaces, 1px borders, gold hover accents, and geometric corner lines.
- Buttons and component variants are implemented in `src/components/ui/` and `src/components/ui/Button.tsx`.

## Responsive and interactive behavior

- Desktop and mobile navigation.
- Fixed header with scroll transition.
- Motion-based hero and section entrance/scale animations.
- Portfolio/blog search and category filters.
- CV modal.
- Admin light/dark mode.
- Lazy-loaded public images.
- Honeypot and local time/rate checks on contact submissions.

## Classification

- Fully implemented: routing, public layouts, CMS listeners, admin CRUD, login, media upload UI, design system.
- Partially implemented: fallback-to-CMS behavior, social webhook, Cloudinary folder rename/delete, contact email delivery status.
- Referenced but unimplemented: `/api/projects/:platformId` explicitly returns “not implemented”.
- Broken or unverifiable: live backend/email/cloud credentials, live data, external Firebase project rules/deployment, automated tests.
