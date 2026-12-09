/**
 * Create-only, opt-in seed for the Mpy portfolio.
 *
 * `--plan` performs no Firebase access. `--dry-run` inspects existing target
 * documents read-only. `--confirm` creates missing documents only; existing
 * content is never overwritten or deleted.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'dotenv';
import { cert, getApps, initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { buildSeedRecords } from '../src/content/seedRecords';
import { countUnpublishedDrafts, createSeedPlan } from '../src/content/seedPlan';
import { PLATFORM_CONFIG } from '../src/config/platform';

function loadLocalEnv(): void {
  const envPath = resolve('.env.local');
  if (!existsSync(envPath)) return;
  const values = parse(readFileSync(envPath, 'utf8'));
  for (const [key, value] of Object.entries(values)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function initializeAdminApp(projectId: string) {
  if (getApps().length > 0) return getApps()[0];

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawServiceAccount) {
    try {
      return initializeApp({
        credential: cert(JSON.parse(rawServiceAccount)),
        projectId,
      });
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is invalid; credential values were not logged.');
    }
  }

  const credentialPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credentialPath) {
    try {
      return initializeApp({
        credential: cert(JSON.parse(readFileSync(credentialPath, 'utf8'))),
        projectId,
      });
    } catch {
      throw new Error('Could not load GOOGLE_APPLICATION_CREDENTIALS; credential values were not logged.');
    }
  }

  return initializeApp({ credential: applicationDefault(), projectId });
}

function printSummary(
  mode: string,
  projectId: string,
  databaseId: string,
  records: ReturnType<typeof buildSeedRecords>,
  counts: { create: number | 'unknown'; update: number; skip: number | string },
): void {
  const collections = [...new Set(records.map(({ path }) => path.split('/')[0]))].sort();
  console.log(`Seed mode: ${mode}`);
  console.log(`Target Firebase project: ${projectId}`);
  console.log(`Target Firestore database: ${databaseId}`);
  console.log(`Target platform ID: ${PLATFORM_CONFIG.id}`);
  console.log(`Documents to create: ${counts.create}`);
  console.log(`Documents to update: ${counts.update} (create-only seed)`);
  console.log(`Documents to skip: ${counts.skip}`);
  console.log(`Unpublished drafts in plan: ${countUnpublishedDrafts(records)}`);
  console.log(`Collections affected: ${collections.join(', ')}`);
}

async function main(): Promise<void> {
  loadLocalEnv();
  const args = new Set(process.argv.slice(2));
  const isPlan = args.has('--plan') || (!args.has('--dry-run') && !args.has('--confirm'));
  const isDryRun = args.has('--dry-run');
  const isConfirm = args.has('--confirm');

  if ([isPlan, isDryRun, isConfirm].filter(Boolean).length !== 1) {
    throw new Error('Choose exactly one mode: --plan, --dry-run, or --confirm.');
  }
  if ([...args].some((arg) => !['--plan', '--dry-run', '--confirm'].includes(arg))) {
    throw new Error('Unknown option. Supported modes: --plan, --dry-run, --confirm.');
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || '(not configured)';
  const databaseId = process.env.FIREBASE_DATABASE_ID || '(default)';
  const records = buildSeedRecords(PLATFORM_CONFIG.id);

  if (isPlan) {
    printSummary('offline plan — no Firebase access or writes', projectId, databaseId, records, {
      create: records.length,
      update: 0,
      skip: 'unknown (existing documents not inspected)',
    });
    console.log('Planned document paths:');
    records.forEach(({ path }) => console.log(`  ${path}`));
    return;
  }

  if (projectId === '(not configured)') {
    throw new Error('Live inspection requires an explicit FIREBASE_PROJECT_ID; the public VITE project ID is not accepted.');
  }
  if (databaseId === 'ai-studio-fc468da0-1e1a-400e-88e6-f4b08255ca24') {
    throw new Error('Refusing to access the previous owner’s Firestore database.');
  }

  const app = initializeAdminApp(projectId);
  const db = databaseId === '(default)' ? getFirestore(app) : getFirestore(app, databaseId);
  const refs = records.map(({ path }) => db.doc(path));

  let existingPaths: Set<string>;
  try {
    const existingSnapshots = await db.getAll(...refs);
    existingPaths = new Set<string>(
      existingSnapshots.filter((snapshot) => snapshot.exists).map((snapshot) => snapshot.ref.path),
    );
  } catch {
    throw new Error('Read-only seed inspection failed. Verify Firebase Admin credentials and target project/database.');
  }

  const plan = createSeedPlan(records, existingPaths, PLATFORM_CONFIG.id);

  printSummary(isDryRun ? 'read-only dry run' : 'confirmed create-only write', projectId, databaseId, records, {
    create: plan.create.length,
    update: 0,
    skip: plan.skip.length,
  });

  if (isDryRun) {
    console.log('Dry run complete — no data written.');
    return;
  }

  if (plan.create.length === 0) {
    console.log('No new documents; existing CMS content was left unchanged.');
    return;
  }

  const batch = db.batch();
  for (const record of plan.create) {
    batch.create(db.doc(record.path), record.data);
  }

  try {
    await batch.commit();
  } catch {
    throw new Error('Seed write failed. No existing documents were overwritten or deleted.');
  }

  console.log(`Created ${plan.create.length} document(s). Existing content was skipped; nothing was updated or deleted.`);
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error instanceof Error ? error.message : 'Unknown error');
  process.exitCode = 1;
});
