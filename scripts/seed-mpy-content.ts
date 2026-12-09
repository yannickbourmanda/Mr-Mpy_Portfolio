/**
 * Opt-in Firestore seed for the Mpy Nangkere Bertrand portfolio.
 *
 * The script is intentionally explicit: it does nothing unless `--confirm` is
 * passed, and it never deletes documents. Content comes from the reviewed
 * `src/content/mpyContent.ts` module so the public fallback, the seed and the
 * verification register cannot drift apart.
 *
 * Usage (with credentials already available to the Admin SDK):
 *   npm run seed:content              # dry run, prints what would be written
 *   npm run seed:content -- --confirm # writes the reviewed records
 *
 * Credentials: set GOOGLE_APPLICATION_CREDENTIALS to a service-account JSON
 * file, or FIREBASE_SERVICE_ACCOUNT_JSON to the JSON content. Alternatively
 * run inside Google Cloud/Vercel with Application Default Credentials.
 */
import { readFileSync } from 'node:fs';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import {
  MPY_ABOUT,
  MPY_ARTICLE_DRAFTS,
  MPY_BLOG_CATEGORIES,
  MPY_CONTACT,
  MPY_EXPERTISE,
  MPY_HOMEPAGE,
  MPY_PROJECTS,
  MPY_SETTINGS,
  MPY_SKILLS,
  MPY_LANGUAGES,
  MPY_TIMELINE,
} from '../src/content/mpyContent';
import { PLATFORM_CONFIG } from '../src/config/platform';

const confirm = process.argv.includes('--confirm');

function initAdmin() {
  if (getApps().length > 0) return getApps()[0];

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw) {
    return initializeApp({ credential: cert(JSON.parse(raw)) });
  }

  const path = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (path) {
    return initializeApp({ credential: cert(JSON.parse(readFileSync(path, 'utf8'))) });
  }

  return initializeApp();
}

function timestampFromIso(iso?: string): Timestamp {
  if (!iso) return Timestamp.now();
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? Timestamp.now() : Timestamp.fromDate(date);
}

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main() {
  const db = getFirestore(
    initAdmin(),
    process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID || undefined,
  );
  const batch = db.batch();
  const writes: string[] = [];

  const put = (collection: string, id: string, data: Record<string, unknown>) => {
    batch.set(db.collection(collection).doc(id), data, { merge: true });
    writes.push(`${collection}/${id}`);
  };

  put('homepage', PLATFORM_CONFIG.id, { ...MPY_HOMEPAGE, platformId: PLATFORM_CONFIG.id });
  put('about', PLATFORM_CONFIG.id, { ...MPY_ABOUT, platformId: PLATFORM_CONFIG.id });
  put('settings', PLATFORM_CONFIG.id, { ...MPY_SETTINGS, platformId: PLATFORM_CONFIG.id });
  put('contact_page', PLATFORM_CONFIG.id, { ...MPY_CONTACT, platformId: PLATFORM_CONFIG.id });

  for (const service of MPY_EXPERTISE) {
    put('services', service.id, {
      ...service,
      desc: service.description,
      platformId: PLATFORM_CONFIG.id,
      status: 'active',
      createdAt: timestampFromIso(),
    });
  }

  for (const project of MPY_PROJECTS) {
    const { id, ...data } = project;
    put('projects', id, {
      ...data,
      platformId: PLATFORM_CONFIG.id,
      status: 'published',
      createdAt: timestampFromIso(project.createdAtIso),
    });
  }

  MPY_TIMELINE.forEach((item, index) => {
    const { id, ...data } = item;
    put('timeline', id, {
      ...data,
      platformId: PLATFORM_CONFIG.id,
      order: item.order || index + 1,
    });
  });

  MPY_SKILLS.forEach((name, index) => {
    put('skills', `${PLATFORM_CONFIG.id}-skill-${index + 1}`, {
      platformId: PLATFORM_CONFIG.id,
      name,
      order: index + 1,
    });
  });

  MPY_LANGUAGES.forEach((name, index) => {
    put('languages', `${PLATFORM_CONFIG.id}-language-${index + 1}`, {
      platformId: PLATFORM_CONFIG.id,
      name,
      order: index + 1,
    });
  });

  for (const draft of MPY_ARTICLE_DRAFTS) {
    const { id, ...data } = draft;
    put('articles', id, {
      ...data,
      platformId: PLATFORM_CONFIG.id,
      status: 'Brouillon',
      createdAt: timestampFromIso(draft.createdAtIso),
    });
  }

  const articleCategories = new Set([
    ...MPY_BLOG_CATEGORIES,
    ...MPY_ARTICLE_DRAFTS.map((draft) => draft.categoryId).filter(Boolean),
  ]);
  for (const name of articleCategories) {
    put('categories', `${PLATFORM_CONFIG.id}-articles-${slug(name)}`, {
      platformId: PLATFORM_CONFIG.id,
      type: 'articles',
      name,
      createdAt: timestampFromIso(),
    });
  }

  const projectCategories = new Set(MPY_PROJECTS.map((project) => project.categoryId).filter(Boolean));
  for (const name of projectCategories) {
    put('categories', `${PLATFORM_CONFIG.id}-projects-${slug(name)}`, {
      platformId: PLATFORM_CONFIG.id,
      type: 'projects',
      name,
      createdAt: timestampFromIso(),
    });
  }

  if (!confirm) {
    console.log('Dry run — no data written. Planned records:');
    for (const path of writes) console.log(`  ${path}`);
    console.log(`\n${writes.length} record(s). Re-run with --confirm to write them.`);
    return;
  }

  await batch.commit();
  console.log(`Wrote ${writes.length} record(s) for ${PLATFORM_CONFIG.id}.`);
  console.log('No documents were deleted. Existing media assets were not modified.');
}

main().catch((error) => {
  console.error('Seed failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
