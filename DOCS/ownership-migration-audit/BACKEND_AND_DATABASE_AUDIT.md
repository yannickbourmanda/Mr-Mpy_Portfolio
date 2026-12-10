# Backend and Database Audit

> Historical audit snapshot from before the Firebase Storage removal and current Firestore rules. Refer to the current migration runbooks for operative configuration.

## Firebase

### Initialization

Firebase client initialization is in `src/config/firebase.ts`. It uses environment variables for API key, auth domain, project ID, storage bucket, sender ID, app ID, measurement ID, and optional named Firestore database ID.

`firebase.json` references Firestore database ID `ai-studio-fc468da0-1e1a-400e-88e6-f4b08255ca24` and local rules files.

### Authentication

- Email/password Firebase Authentication.
- Session-only browser persistence.
- Public `/admin/setup` account creation route.
- First user becomes `admin`; later users become `pending_admin`.
- `useAuth` also promotes the first user and a hardcoded previous-owner email to admin when a user document is missing.
- Protected routes require `users/{uid}.role === 'admin'`.
- Admin user management can change users to `admin` or `pending_admin` and delete user documents.
- Setup stores profile fields and role in Firestore.

External verification needed: whether Email/Password is enabled, actual users, MFA status, Firebase account ownership, and account deletion/export.

### Firestore collections

Verified source references:

- `homepage/{platformId}`
- `settings/{platformId}`
- `settings/cv`
- `about/{platformId}`
- `contact_page/{platformId}`
- `social_links`
- `projects`
- `articles`
- `services`
- `publications`
- `timeline`
- `skills`
- `languages`
- `categories`
- `media`
- `contact_messages`
- `users/{uid}`
- `activities`

The platform filter is `portfolio-narcisse` in `src/config/platform.ts`.

### Security rules

`firestore.rules` grants read and write access to all documents: this is a critical issue. `storage.rules` allows public reads and authenticated writes. Neither rule enforces the application role model.

### Storage

Firebase Storage is initialized in `src/config/firebase.ts`, but the verified upload implementation is Cloudinary. Firebase Storage may be available but no concrete application upload references were found.

## Express/Node API

`api/index.ts` implements:

- `GET /api/health`
- `POST /api/log-error`
- `POST /api/webhooks/social`
- `POST /api/contact`
- `GET /api/projects/:platformId` (explicitly unimplemented)
- Cloudinary delete and folder rename routes mounted under `/api/cloudinary`

Middleware: JSON parsing, CORS, Helmet. Helmet CSP is disabled. No request schema validation, generic rate limiting, or webhook payload validation beyond the social secret header was found.

In local mode, Vite middleware runs and Express listens on port 3000. In production, Vercel serves the Express app as a serverless function and rewrites `/api/*`.

## Contact workflow

1. Public form performs a honeypot check.
2. It rejects submissions under three seconds with fake success for bots.
3. It applies a browser-only one-minute localStorage delay.
4. It creates `contact_messages` directly in Firestore.
5. It sends the same data to `/api/contact`.
6. Resend is optional and defaults to a hardcoded previous-owner email.
7. The frontend reports success even if Firestore succeeds but `/api/contact` fails or returns an error.

## CMS behavior

The CMS is largely usable through Firestore. Public pages subscribe to real-time data with `onSnapshot`. Some pages add built-in fallback content when data is empty, while others show blank or use fallback fields. Migration must avoid publishing fallback identity content before replacing data.
