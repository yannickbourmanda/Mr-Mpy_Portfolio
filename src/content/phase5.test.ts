import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { MPY_ARTICLE_DRAFTS, MPY_PROJECTS } from './mpyContent';
import {
  isPlatformRecord,
  isPublishedArticle,
  isPublishedProject,
  isPublishedPublication,
} from './publication';
import { buildSeedRecords } from './seedRecords';
import { countUnpublishedDrafts, createSeedPlan } from './seedPlan';
import { submitContactMessage, type ContactMessage } from '../../api/contact-submission';
import { PLATFORM_CONFIG } from '../config/platform';

const fixedNow = new Date('2026-12-10T12:00:00.000Z');
const seedRecords = buildSeedRecords(PLATFORM_CONFIG.id, fixedNow);

test('public content guards require the Mpy platform and explicit publication status', () => {
  assert.equal(isPlatformRecord({ platformId: PLATFORM_CONFIG.id }, PLATFORM_CONFIG.id), true);
  assert.equal(isPlatformRecord({ platformId: 'portfolio-narcisse' }, PLATFORM_CONFIG.id), false);
  assert.equal(isPlatformRecord(null, PLATFORM_CONFIG.id), false);

  assert.equal(isPublishedProject({ platformId: PLATFORM_CONFIG.id, status: 'published' }, PLATFORM_CONFIG.id), true);
  assert.equal(isPublishedProject({ platformId: PLATFORM_CONFIG.id, status: 'draft' }, PLATFORM_CONFIG.id), false);
  assert.equal(isPublishedProject({ platformId: 'portfolio-narcisse', status: 'published' }, PLATFORM_CONFIG.id), false);

  assert.equal(isPublishedArticle({ platformId: PLATFORM_CONFIG.id, status: 'Publié' }, PLATFORM_CONFIG.id), true);
  assert.equal(isPublishedArticle({ platformId: PLATFORM_CONFIG.id, status: 'published' }, PLATFORM_CONFIG.id), true);
  assert.equal(isPublishedArticle({ platformId: PLATFORM_CONFIG.id, status: 'Brouillon' }, PLATFORM_CONFIG.id), false);
  assert.equal(isPublishedArticle({ platformId: PLATFORM_CONFIG.id }, PLATFORM_CONFIG.id), false);
  assert.equal(isPublishedPublication({ platformId: PLATFORM_CONFIG.id, status: 'published' }, PLATFORM_CONFIG.id), true);
  assert.equal(isPublishedPublication({ platformId: PLATFORM_CONFIG.id, status: 'draft' }, PLATFORM_CONFIG.id), false);
});

test('seed records validate platform and preserve four anonymous unpublished editorial proposals', () => {
  assert.equal(countUnpublishedDrafts(seedRecords), 4);
  const drafts = seedRecords.filter(({ path }) => path.startsWith('articles/'));
  assert.equal(drafts.length, 4);
  for (const { data } of drafts) {
    assert.equal(data.platformId, PLATFORM_CONFIG.id);
    assert.equal(data.status, 'Brouillon');
    assert.equal(data.author, '');
    assert.equal('createdAtIso' in data, false);
    assert.equal(data.createdAt, fixedNow);
  }
  assert.equal(MPY_ARTICLE_DRAFTS.every((draft) => draft.author === '' && draft.status === 'Brouillon'), true);

  const project = seedRecords.find(({ path }) => path === `projects/${MPY_PROJECTS[0].id}`);
  assert.ok(project);
  assert.match(String(project.data.description), /M2E Polytechnique/);
  assert.equal(project.data.status, 'published');
  assert.equal(project.data.createdAt, fixedNow);
});

test('seed plan is create-only and idempotent, rejecting invalid or cross-platform inputs', () => {
  const existing = new Set(seedRecords.slice(0, 3).map(({ path }) => path));
  const firstPlan = createSeedPlan(seedRecords, existing, PLATFORM_CONFIG.id);
  assert.equal(firstPlan.create.length + firstPlan.skip.length, seedRecords.length);
  assert.equal(firstPlan.skip.length, 3);
  assert.equal(firstPlan.create.length, seedRecords.length - 3);

  const rerun = createSeedPlan(seedRecords, new Set(seedRecords.map(({ path }) => path)), PLATFORM_CONFIG.id);
  assert.equal(rerun.create.length, 0);
  assert.equal(rerun.skip.length, seedRecords.length);
  assert.throws(() => createSeedPlan([{ path: 'projects/foreign', data: { platformId: 'portfolio-narcisse' } }], new Set(), PLATFORM_CONFIG.id));
  assert.throws(() => createSeedPlan([{ path: 'projects/invalid/path', data: {} }], new Set(), PLATFORM_CONFIG.id));
  assert.throws(() => createSeedPlan([{ path: 'projects/missing-platform', data: {} }], new Set(), PLATFORM_CONFIG.id));
  assert.throws(() => createSeedPlan([
    { path: 'projects/duplicate', data: { platformId: PLATFORM_CONFIG.id } },
    { path: 'projects/duplicate', data: { platformId: PLATFORM_CONFIG.id } },
  ], new Set(), PLATFORM_CONFIG.id));
});

test('contact submission persists first and reports email failures without losing the saved message', async () => {
  const message: ContactMessage = {
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    subject: 'Test subject',
    message: 'A sufficiently long test message.',
    platformId: PLATFORM_CONFIG.id,
  };
  const persisted: ContactMessage[] = [];

  const unavailableEmail = await submitContactMessage(message, {
    persist: async (value) => { persisted.push(value); },
  });
  assert.deepEqual(unavailableEmail, { emailSent: false });

  const providerFailure = await submitContactMessage(message, {
    persist: async (value) => { persisted.push(value); },
    notify: async () => { throw new Error('simulated mail provider failure'); },
  });
  assert.deepEqual(providerFailure, { emailSent: false });
  assert.equal(persisted.length, 2);

  let notificationAttempted = false;
  await assert.rejects(submitContactMessage(message, {
    persist: async () => { throw new Error('simulated Firestore failure'); },
    notify: async () => { notificationAttempted = true; return true; },
  }));
  assert.equal(notificationAttempted, false);
});

process.env.NODE_ENV = 'production';
delete process.env.RESEND_API_KEY;
const { default: apiApp } = await import('../../api/index');
const apiServer = apiApp.listen(0, '127.0.0.1');
await new Promise<void>((resolve, reject) => {
  apiServer.once('listening', resolve);
  apiServer.once('error', reject);
});
const address = apiServer.address();
assert.ok(address && typeof address !== 'string');
const apiBaseUrl = `http://127.0.0.1:${address.port}`;

after(async () => {
  await new Promise<void>((resolve, reject) => {
    apiServer.close((error) => error ? reject(error) : resolve());
  });
});

test('API health endpoint responds without contacting external services', async () => {
  const response = await fetch(`${apiBaseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.equal((await response.json() as { status: string }).status, 'ok');
});

test('contact and project API reject invalid or foreign platform requests without external services', async () => {
  const invalidContact = await fetch(`${apiBaseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', message: 'short' }),
  });
  assert.equal(invalidContact.status, 400);

  const foreignContact = await fetch(`${apiBaseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'valid@example.com',
      message: 'This is a sufficiently long message.',
      platformId: 'portfolio-narcisse',
    }),
  });
  assert.equal(foreignContact.status, 400);

  const foreignProjects = await fetch(`${apiBaseUrl}/api/projects/portfolio-narcisse`);
  assert.equal(foreignProjects.status, 404);

  const unauthenticatedDelete = await fetch(`${apiBaseUrl}/api/cloudinary/delete`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ publicId: `${PLATFORM_CONFIG.id}/images/test` }),
  });
  assert.equal(unauthenticatedDelete.status, 401);

  const unauthenticatedRename = await fetch(`${apiBaseUrl}/api/cloudinary/rename-folder`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      oldFolder: `${PLATFORM_CONFIG.id}/projects/old`,
      newFolder: `${PLATFORM_CONFIG.id}/projects/new`,
    }),
  });
  assert.equal(unauthenticatedRename.status, 401);
});

test('contact API enforces its server-side rate limit', async () => {
  const statuses: number[] = [];
  for (let request = 0; request < 4; request += 1) {
    const response = await fetch(`${apiBaseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'invalid', message: 'short' }),
    });
    statuses.push(response.status);
  }
  assert.deepEqual(statuses, [400, 400, 400, 429]);
});
