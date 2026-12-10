import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

const projectId = 'demo-mpy';
const platformId = 'portfolio-mpy-nangkere-bertrand';
const formerPlatformId = 'portfolio-narcisse';
const cvDocumentId = 'portfolio-mpy-nangkere-bertrand-cv';
let testEnv: RulesTestEnvironment | undefined;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});

after(async () => {
  await testEnv?.cleanup();
});

function getTestEnvironment(): RulesTestEnvironment {
  if (!testEnv) {
    throw new Error('Firebase rules test environment was not initialized.');
  }
  return testEnv;
}

async function seedFirestore(records: Array<{ path: string; data: Record<string, unknown> }>) {
  await getTestEnvironment().withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all(records.map(({ path, data }) => setDoc(doc(db, path), data)));
  });
}

test('public singleton reads require both the Mpy path and platform identifier', async () => {
  await seedFirestore([
    { path: `homepage/${platformId}`, data: { platformId, title: 'Mpy' } },
    { path: `about/${platformId}`, data: { platformId, biography: 'Verified' } },
    { path: `settings/${platformId}`, data: { platformId, siteTitle: 'Mpy Portfolio' } },
    { path: `settings/${cvDocumentId}`, data: { platformId, cvUrl: '' } },
    { path: 'settings/cv', data: { platformId: formerPlatformId, cvUrl: 'https://example.test/old.pdf' } },
    { path: `contact_page/${platformId}`, data: { platformId, email: '' } },
    { path: `homepage/${formerPlatformId}`, data: { platformId: formerPlatformId, title: 'Former owner' } },
  ]);

  const publicDb = getTestEnvironment().unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(publicDb, `homepage/${platformId}`)));
  await assertSucceeds(getDoc(doc(publicDb, `about/${platformId}`)));
  await assertSucceeds(getDoc(doc(publicDb, `settings/${platformId}`)));
  await assertSucceeds(getDoc(doc(publicDb, `settings/${cvDocumentId}`)));
  await assertSucceeds(getDoc(doc(publicDb, `contact_page/${platformId}`)));
  await assertFails(getDoc(doc(publicDb, 'settings/cv')));
  await assertFails(getDoc(doc(publicDb, `homepage/${formerPlatformId}`)));

  await getTestEnvironment().withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), `homepage/${platformId}`), {
      platformId: formerPlatformId,
      title: 'Wrong platform at Mpy path',
    });
  });
  await assertFails(getDoc(doc(publicDb, `homepage/${platformId}`)));
});

test('public collection queries and direct details exclude drafts and foreign records', async () => {
  await seedFirestore([
    { path: 'projects/public-project', data: { platformId, status: 'published' } },
    { path: 'projects/draft-project', data: { platformId, status: 'draft' } },
    { path: 'projects/foreign-project', data: { platformId: formerPlatformId, status: 'published' } },
    { path: 'articles/public-article', data: { platformId, status: 'Publié' } },
    { path: 'articles/draft-article', data: { platformId, status: 'Brouillon' } },
    { path: 'services/active-service', data: { platformId, status: 'active' } },
    { path: 'services/inactive-service', data: { platformId, status: 'inactive' } },
    { path: 'publications/published-publication', data: { platformId, status: 'published' } },
    { path: 'publications/draft-publication', data: { platformId, status: 'draft' } },
  ]);

  const publicDb = getTestEnvironment().unauthenticatedContext().firestore();
  const visibleProjects = await assertSucceeds(getDocs(query(
    collection(publicDb, 'projects'),
    where('platformId', '==', platformId),
    where('status', '==', 'published'),
  )));
  assert.deepEqual(visibleProjects.docs.map(({ id }) => id), ['public-project']);

  const visibleArticles = await assertSucceeds(getDocs(query(
    collection(publicDb, 'articles'),
    where('platformId', '==', platformId),
    where('status', '==', 'Publié'),
  )));
  assert.deepEqual(visibleArticles.docs.map(({ id }) => id), ['public-article']);

  const visibleServices = await assertSucceeds(getDocs(query(
    collection(publicDb, 'services'),
    where('platformId', '==', platformId),
    where('status', '==', 'active'),
  )));
  assert.deepEqual(visibleServices.docs.map(({ id }) => id), ['active-service']);

  const visiblePublications = await assertSucceeds(getDocs(query(
    collection(publicDb, 'publications'),
    where('platformId', '==', platformId),
    where('status', '==', 'published'),
  )));
  assert.deepEqual(visiblePublications.docs.map(({ id }) => id), ['published-publication']);

  await assertFails(getDocs(collection(publicDb, 'projects')));
  await assertFails(getDoc(doc(publicDb, 'projects/draft-project')));
  await assertFails(getDoc(doc(publicDb, 'projects/foreign-project')));
  await assertFails(getDoc(doc(publicDb, 'articles/draft-article')));
  await assertFails(getDoc(doc(publicDb, 'services/inactive-service')));
  await assertFails(getDoc(doc(publicDb, 'publications/draft-publication')));
});

test('only Mpy administrators can manage CMS records and private media', async () => {
  await seedFirestore([
    { path: 'users/admin-user', data: { role: 'admin' } },
    { path: 'users/regular-user', data: { role: 'user' } },
    { path: 'media/private-file', data: { platformId, secure_url: 'https://example.test/file' } },
    { path: 'categories/private-category', data: { platformId, name: 'Private' } },
    { path: 'contact_messages/private-message', data: { platformId, message: 'Private message' } },
  ]);

  const adminDb = getTestEnvironment().authenticatedContext('admin-user').firestore();
  const regularDb = getTestEnvironment().authenticatedContext('regular-user').firestore();
  const publicDb = getTestEnvironment().unauthenticatedContext().firestore();

  await assertSucceeds(setDoc(doc(adminDb, 'projects/admin-created'), {
    platformId,
    status: 'draft',
  }));
  await assertFails(setDoc(doc(adminDb, 'projects/foreign-created'), {
    platformId: formerPlatformId,
    status: 'published',
  }));
  await assertFails(setDoc(doc(regularDb, 'projects/regular-created'), {
    platformId,
    status: 'published',
  }));
  await assertSucceeds(getDoc(doc(adminDb, 'categories/private-category')));
  await assertFails(getDoc(doc(publicDb, 'categories/private-category')));
  await assertSucceeds(getDoc(doc(adminDb, 'contact_messages/private-message')));
  await assertFails(getDoc(doc(publicDb, 'contact_messages/private-message')));
  await assertSucceeds(getDoc(doc(regularDb, 'users/regular-user')));
  await assertFails(getDoc(doc(publicDb, 'users/admin-user')));
  await assertSucceeds(getDoc(doc(adminDb, 'media/private-file')));
  await assertFails(getDoc(doc(publicDb, 'media/private-file')));
  await assertFails(getDoc(doc(regularDb, 'media/private-file')));
});

test('admin publication changes affect public direct-detail access', async () => {
  await seedFirestore([{ path: 'projects/lifecycle-project', data: { platformId, status: 'draft' } }]);

  const adminDb = getTestEnvironment().authenticatedContext('publication-admin').firestore();
  const publicDb = getTestEnvironment().unauthenticatedContext().firestore();
  await seedFirestore([{ path: 'users/publication-admin', data: { role: 'admin' } }]);

  await assertFails(getDoc(doc(publicDb, 'projects/lifecycle-project')));
  await assertSucceeds(setDoc(doc(adminDb, 'projects/lifecycle-project'), {
    platformId,
    status: 'published',
  }));
  await assertSucceeds(getDoc(doc(publicDb, 'projects/lifecycle-project')));
  await assertSucceeds(setDoc(doc(adminDb, 'projects/lifecycle-project'), {
    platformId,
    status: 'draft',
  }));
  await assertFails(getDoc(doc(publicDb, 'projects/lifecycle-project')));
});

test('Storage permits only authenticated administrators and approved file types', async () => {
  await seedFirestore([
    { path: 'users/storage-admin', data: { role: 'admin' } },
    { path: 'users/storage-user', data: { role: 'user' } },
  ]);

  const adminStorage = getTestEnvironment().authenticatedContext('storage-admin').storage();
  const regularStorage = getTestEnvironment().authenticatedContext('storage-user').storage();
  const publicStorage = getTestEnvironment().unauthenticatedContext().storage();
  const pdf = new Uint8Array([37, 80, 68, 70]);

  await assertSucceeds(uploadBytes(ref(adminStorage, 'documents/approved.pdf'), pdf, {
    contentType: 'application/pdf',
  }));
  await assertFails(uploadBytes(ref(regularStorage, 'documents/denied.pdf'), pdf, {
    contentType: 'application/pdf',
  }));
  await assertFails(uploadBytes(ref(publicStorage, 'documents/denied.pdf'), pdf, {
    contentType: 'application/pdf',
  }));
  await assertFails(uploadBytes(ref(adminStorage, 'documents/denied.txt'), pdf, {
    contentType: 'text/plain',
  }));
});
