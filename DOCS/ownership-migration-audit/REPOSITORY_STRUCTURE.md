# Repository Structure

> Historical repository snapshot. Firebase Storage rules shown below were removed in the later Cloudinary-only media migration.

## Root

```text
/
├── api/
│   └── index.ts
├── components/
│   └── ui/
├── DOCS/
│   ├── 01_PROJECT_OVERVIEW.md through 10_DIAGRAM.md
│   ├── Design/
│   └── diagrams/
├── hooks/
│   └── use-mobile.ts
├── lib/
│   └── utils.ts
├── public/
│   ├── images/.gitkeep
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── App.tsx
│   ├── ErrorBoundary.tsx
│   ├── api-cloudinary.ts
│   ├── index.css
│   ├── main.tsx
│   ├── vite-env.d.ts
│   ├── assets/images/
│   ├── components/
│   │   ├── CVModal.tsx
│   │   ├── SEO.tsx
│   │   ├── admin/
│   │   ├── layout/
│   │   └── ui/
│   ├── config/
│   │   ├── defaultArticles.ts
│   │   ├── firebase.ts
│   │   └── platform.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useMedia.ts
│   ├── pages/
│   └── services/
│       ├── activityService.ts
│       └── cloudinary.ts
├── .env.example
├── .gitignore
├── components.json
├── firebase.json
├── firestore.rules
├── storage.rules
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

## Important files

| File | Responsibility |
|---|---|
| `src/App.tsx` | Public/admin routing, global settings listener, analytics initialization |
| `src/main.tsx` | React mount point |
| `src/config/firebase.ts` | Firebase client initialization |
| `src/config/platform.ts` | Fixed platform ID and display metadata |
| `src/pages/` | Public page implementations |
| `src/components/layout/` | Navbar, footer, public layout, protected admin layout |
| `src/components/admin/` | CMS and admin pages |
| `src/hooks/useAuth.ts` | Firebase auth state and role document creation |
| `src/services/cloudinary.ts` | Browser upload metadata and media deletion helpers |
| `src/api-cloudinary.ts` | Server-side Cloudinary delete/folder operations |
| `api/index.ts` | Express/ Vercel API entry point |
| `firestore.rules` | Firestore access policy |
| `storage.rules` | Firebase Storage access policy |
| `firebase.json` | Firebase database ID and rules file mapping |
| `vercel.json` | SPA/API routing |
| `src/index.css` | Global Tailwind theme and design tokens |
| `public/sitemap.xml` | Static sitemap |
| `public/robots.txt` | Search crawler policy |

## Documentation status

The repository contains 10 French documentation files under `DOCS/`. They describe intended architecture and operations, but this audit verifies implementation from source and does not treat documentation claims as implementation facts.

