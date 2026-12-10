import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { getAdminApp } from './firebase-admin';

const originalProjectId = process.env.FIREBASE_PROJECT_ID;
const originalServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

after(() => {
  if (originalProjectId === undefined) delete process.env.FIREBASE_PROJECT_ID;
  else process.env.FIREBASE_PROJECT_ID = originalProjectId;

  if (originalServiceAccount === undefined) delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  else process.env.FIREBASE_SERVICE_ACCOUNT_JSON = originalServiceAccount;
});

test('Firebase Admin reports malformed and mismatched service-account configuration safely', () => {
  process.env.FIREBASE_PROJECT_ID = 'demo-mpy';
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = 'not-json';
  assert.throws(() => getAdminApp(), /must contain valid service-account JSON/);

  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({ project_id: 'demo-mpy' });
  assert.throws(() => getAdminApp(), /missing required service-account fields/);

  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id: 'unapproved-project',
    client_email: 'test@example.invalid',
    private_key: 'not-a-real-private-key',
  });
  assert.throws(() => getAdminApp(), /does not match FIREBASE_PROJECT_ID/);
});
