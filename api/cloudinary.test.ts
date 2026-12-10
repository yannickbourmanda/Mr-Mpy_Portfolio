import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import type { Firestore } from 'firebase-admin/firestore';
import { after, before, beforeEach, test } from 'node:test';
import { createCloudinaryRouter } from '../src/api-cloudinary.js';

const platformId = 'portfolio-mpy-nangkere-bertrand';
const cloudName = 'test-cloud';
const apiSecret = 'test-cloudinary-secret';
const fixedNow = 1_700_000_000_000;

type Data = Record<string, unknown>;

class FakeDocumentReference {
  constructor(
    private readonly store: FakeFirestore,
    readonly collectionName: string,
    readonly id: string,
  ) {}

  async get() {
    const data = this.store.get(this.collectionName, this.id);
    return { exists: data !== undefined, data: () => data };
  }

  async create(data: Data) {
    if (this.store.get(this.collectionName, this.id)) throw new Error('already exists');
    this.store.set(this.collectionName, this.id, data);
  }

  async update(data: Data) {
    const current = this.store.get(this.collectionName, this.id);
    if (!current) throw new Error('document not found');
    this.store.set(this.collectionName, this.id, { ...current, ...data });
  }

  async delete() {
    this.store.delete(this.collectionName, this.id);
  }
}

class FakeFirestore {
  private readonly records = new Map<string, Map<string, Data>>();

  clear() {
    this.records.clear();
  }

  get(collectionName: string, id: string) {
    return this.records.get(collectionName)?.get(id);
  }

  set(collectionName: string, id: string, data: Data) {
    const collection = this.records.get(collectionName) ?? new Map<string, Data>();
    collection.set(id, data);
    this.records.set(collectionName, collection);
  }

  delete(collectionName: string, id: string) {
    this.records.get(collectionName)?.delete(id);
  }

  collection(collectionName: string) {
    return {
      doc: (id: string) => new FakeDocumentReference(this, collectionName, id),
      where: (field: string, operator: string, value: unknown) => ({
        get: async () => {
          assert.equal(operator, '==');
          const records = this.records.get(collectionName) ?? new Map<string, Data>();
          const docs = Array.from(records.entries())
            .filter(([, data]) => data[field] === value)
            .map(([id, data]) => ({
              id,
              data: () => data,
              ref: new FakeDocumentReference(this, collectionName, id),
            }));
          return { docs };
        },
      }),
    };
  }
}

const firestore = new FakeFirestore();
const destroyedAssets: Array<{ publicId: string; resourceType: string; deliveryType: string }> = [];
const renamedFolders: Array<{ oldFolder: string; newFolder: string }> = [];
let server: ReturnType<typeof import('node:http').createServer>;
let baseUrl = '';
let providerAssetBytes = 120;

function responseSignature(publicId: string, version: number) {
  return cloudinary.utils.api_sign_request({ public_id: publicId, version }, apiSecret);
}

async function request(
  path: string,
  options: { token?: string; method?: string; body?: Data } = {},
) {
  const headers: Record<string, string> = {};
  if (options.body) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  return fetch(`${baseUrl}/api/cloudinary${path}`, {
    method: options.method ?? 'POST',
    headers,
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
}

async function signPdf(accessStatus: 'public' | 'restricted' = 'public') {
  const response = await request('/upload/sign', {
    token: 'admin-token',
    body: {
      fileName: 'report.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 150,
      folder: 'Documents',
      accessStatus,
    },
  });
  return { response, signed: await response.json() as Record<string, any> };
}

function cloudinaryResult(signed: Record<string, any>, options: { bytes?: number; signature?: string } = {}) {
  const version = 123456;
  const publicId = signed.publicId as string;
  const resourceType = signed.resourceType as string;
  const deliveryType = signed.deliveryType as string;
  const format = publicId.endsWith('.pdf') ? 'pdf' : 'png';
  const assetPath = resourceType === 'raw' ? publicId : `${publicId}.${format}`;
  return {
    asset_id: 'cloudinary-asset-123',
    public_id: publicId,
    resource_type: resourceType,
    version,
    format,
    bytes: options.bytes ?? 120,
    signature: options.signature ?? responseSignature(publicId, version),
    secure_url: `https://res.cloudinary.com/${cloudName}/${resourceType}/${deliveryType}/v${version}/${assetPath}`,
    width: resourceType === 'image' ? 100 : undefined,
    height: resourceType === 'image' ? 80 : undefined,
  };
}

before(async () => {
  process.env.CLOUDINARY_CLOUD_NAME = cloudName;
  process.env.CLOUDINARY_API_KEY = 'test-cloudinary-api-key';
  process.env.CLOUDINARY_API_SECRET = apiSecret;
  cloudinary.config({ cloud_name: cloudName, api_key: 'test-cloudinary-api-key', api_secret: apiSecret });

  const app = express();
  app.use(express.json());
  app.use('/api/cloudinary', createCloudinaryRouter({
    async verifyIdToken(token) {
      if (token === 'admin-token') return { uid: 'admin-user' };
      if (token === 'regular-token') return { uid: 'regular-user' };
      throw new Error('invalid token');
    },
    getDb: () => firestore as unknown as Firestore,
    signRequest: (parameters, secret) => cloudinary.utils.api_sign_request(parameters, secret),
    verifyResponse(publicId, version, signature, secret) {
      const expected = cloudinary.utils.api_sign_request({ public_id: publicId, version }, secret);
      return expected === signature;
    },
    async getAssetMetadata(publicId, resourceType, deliveryType) {
      const version = 123456;
      const format = publicId.endsWith('.pdf') ? 'pdf' : 'png';
      const assetPath = resourceType === 'raw' ? publicId : `${publicId}.${format}`;
      return {
        asset_id: 'cloudinary-asset-123',
        public_id: publicId,
        resource_type: resourceType,
        type: deliveryType,
        version,
        format,
        bytes: providerAssetBytes,
        secure_url: `https://res.cloudinary.com/${cloudName}/${resourceType}/${deliveryType}/v${version}/${assetPath}`,
        width: resourceType === 'image' ? 100 : undefined,
        height: resourceType === 'image' ? 80 : undefined,
      };
    },
    async destroy(publicId, resourceType, deliveryType) {
      destroyedAssets.push({ publicId, resourceType, deliveryType });
      return { result: 'ok' };
    },
    async renameFolder(oldFolder, newFolder) {
      renamedFolders.push({ oldFolder, newFolder });
      return { status: 'ok' };
    },
    privateDownloadUrl(publicId, format, resourceType, deliveryType, expiresAt) {
      return `https://download.test/${resourceType}/${deliveryType}/${publicId}.${format}?expires_at=${expiresAt}`;
    },
    now: () => fixedNow,
  }));
  server = app.listen(0);
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not start');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

beforeEach(() => {
  firestore.clear();
  firestore.set('users', 'admin-user', { role: 'admin' });
  firestore.set('users', 'regular-user', { role: 'user' });
  destroyedAssets.length = 0;
  renamedFolders.length = 0;
  providerAssetBytes = 120;
});

after(async () => {
  server.close();
  await once(server, 'close');
});

test('signs platform-scoped image uploads for authenticated administrators', async () => {
  const response = await request('/upload/sign', {
    token: 'admin-token',
    body: {
      fileName: 'portrait.png',
      mimeType: 'image/png',
      sizeBytes: 200,
      folder: 'Profile',
    },
  });
  const signed = await response.json() as Record<string, any>;

  assert.equal(response.status, 200);
  assert.match(signed.publicId, new RegExp(`^${platformId}/Profile/`));
  assert.equal(signed.resourceType, 'image');
  assert.equal(signed.deliveryType, 'upload');
  assert.equal(signed.uploadUrl, `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
  assert.equal(
    signed.signature,
    cloudinary.utils.api_sign_request(signed.parameters, apiSecret),
  );
  assert.match(signed.parameters.context, /platform_id=portfolio-mpy-nangkere-bertrand/);
  assert.match(signed.parameters.context, /owner_uid=admin-user/);
});

test('signs video uploads with the Cloudinary video resource type', async () => {
  const response = await request('/upload/sign', {
    token: 'admin-token',
    body: {
      fileName: 'presentation.mp4',
      mimeType: 'video/mp4',
      sizeBytes: 1024,
      folder: 'Presentations',
    },
  });
  const signed = await response.json() as Record<string, any>;

  assert.equal(response.status, 200);
  assert.equal(signed.resourceType, 'video');
  assert.equal(signed.uploadUrl, `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`);
});

test('rejects unauthorized uploads, invalid MIME types, and excessive declared sizes', async () => {
  const unauthenticated = await request('/upload/sign', {
    body: { fileName: 'profile.png', mimeType: 'image/png', sizeBytes: 100, folder: 'Profile' },
  });
  const invalidMime = await request('/upload/sign', {
    token: 'admin-token',
    body: { fileName: 'profile.png', mimeType: 'text/html', sizeBytes: 100, folder: 'Profile' },
  });
  const invalidExtension = await request('/upload/sign', {
    token: 'admin-token',
    body: { fileName: 'vector.svg', mimeType: 'image/svg+xml', sizeBytes: 100, folder: 'Profile' },
  });
  const oversized = await request('/upload/sign', {
    token: 'admin-token',
    body: { fileName: 'report.pdf', mimeType: 'application/pdf', sizeBytes: 10 * 1024 * 1024 + 1, folder: 'Documents' },
  });
  const nonAdmin = await request('/upload/sign', {
    token: 'regular-token',
    body: { fileName: 'profile.png', mimeType: 'image/png', sizeBytes: 100, folder: 'Profile' },
  });

  assert.equal(unauthenticated.status, 401);
  assert.equal(invalidMime.status, 400);
  assert.equal(invalidExtension.status, 400);
  assert.equal(oversized.status, 413);
  assert.equal(nonAdmin.status, 403);
});

test('verifies Cloudinary signatures and actual upload size before saving metadata', async () => {
  const { response: signResponse, signed } = await signPdf();
  assert.equal(signResponse.status, 200);

  const invalidSignature = cloudinaryResult(signed, { signature: '0'.repeat(40) });
  const invalidResponse = await request('/upload/complete', {
    token: 'admin-token',
    body: { intentId: signed.intentId, result: invalidSignature },
  });
  assert.equal(invalidResponse.status, 400);
  assert.equal(firestore.get('media', 'cloudinary-asset-123'), undefined);

  providerAssetBytes = 10 * 1024 * 1024 + 1;
  const oversizedResponse = await request('/upload/complete', {
    token: 'admin-token',
    body: { intentId: signed.intentId, result: cloudinaryResult(signed, { bytes: 120 }) },
  });
  assert.equal(oversizedResponse.status, 413);
  assert.equal(destroyedAssets.length, 1);
  assert.equal(firestore.get('media', 'cloudinary-asset-123'), undefined);
});

test('persists verified public upload metadata and supports safe profile-image replacement', async () => {
  const sign = await request('/upload/sign', {
    token: 'admin-token',
    body: { fileName: 'portrait.png', mimeType: 'image/png', sizeBytes: 100, folder: 'Profile' },
  });
  const signed = await sign.json() as Record<string, any>;
  const complete = await request('/upload/complete', {
    token: 'admin-token',
    body: { intentId: signed.intentId, result: cloudinaryResult(signed, { bytes: 1 }) },
  });
  const media = await complete.json() as Record<string, any>;

  assert.equal(complete.status, 201);
  assert.equal(media.assetId, 'cloudinary-asset-123');
  assert.equal(media.publicId, signed.publicId);
  assert.equal(media.resourceType, 'image');
  assert.equal(media.format, 'png');
  assert.equal(media.bytes, 120);
  assert.equal(media.mimeType, 'image/png');
  assert.equal(media.folder, `${platformId}/Profile`);
  assert.equal(media.platformId, platformId);
  assert.equal(media.accessStatus, 'public');
  assert.equal(media.ownerUid, 'admin-user');
  assert.equal(media.secureUrl, cloudinaryResult(signed).secure_url);
  assert.ok(media.createdAt);

  const retriedCompletion = await request('/upload/complete', {
    token: 'admin-token',
    body: { intentId: signed.intentId, result: cloudinaryResult(signed) },
  });
  assert.equal(retriedCompletion.status, 200);
  assert.equal((await retriedCompletion.json() as Record<string, any>).assetId, media.assetId);

  firestore.set('about', platformId, { platformId, profileImage: media.secureUrl });
  const blockedDelete = await request('/delete', {
    token: 'admin-token',
    body: { assetId: media.assetId },
  });
  assert.equal(blockedDelete.status, 409);
  assert.equal(destroyedAssets.length, 0);

  firestore.set('about', platformId, { platformId, profileImage: 'https://res.cloudinary.com/test-cloud/image/upload/new.png' });
  const deleteAfterReplacement = await request('/delete', {
    token: 'admin-token',
    body: { assetId: media.assetId },
  });
  assert.equal(deleteAfterReplacement.status, 200);
  assert.deepEqual(destroyedAssets, [{
    publicId: signed.publicId,
    resourceType: 'image',
    deliveryType: 'upload',
  }]);
  assert.equal(firestore.get('media', media.assetId), undefined);
});

test('uploads PDFs as raw restricted documents and only issues expiring admin download links', async () => {
  const { response: signResponse, signed } = await signPdf('restricted');
  assert.equal(signResponse.status, 200);
  assert.equal(signed.resourceType, 'raw');
  assert.equal(signed.deliveryType, 'authenticated');
  assert.match(signed.uploadUrl, /\/raw\/authenticated\/upload$/);
  assert.ok(signed.publicId.endsWith('.pdf'));

  const complete = await request('/upload/complete', {
    token: 'admin-token',
    body: { intentId: signed.intentId, result: cloudinaryResult(signed) },
  });
  const media = await complete.json() as Record<string, any>;
  assert.equal(complete.status, 201);
  assert.equal(media.accessStatus, 'restricted');
  assert.equal(media.mimeType, 'application/pdf');

  const unauthorized = await request(`/media/${media.assetId}/download`, { method: 'GET' });
  const nonAdmin = await request(`/media/${media.assetId}/download`, { method: 'GET', token: 'regular-token' });
  const authorized = await request(`/media/${media.assetId}/download`, { method: 'GET', token: 'admin-token' });
  const download = await authorized.json() as { url: string; expiresAt: number };
  assert.equal(unauthorized.status, 401);
  assert.equal(nonAdmin.status, 403);
  assert.equal(authorized.status, 200);
  assert.match(download.url, /raw\/authenticated/);
  assert.equal(download.expiresAt, Math.floor(fixedNow / 1000) + 300);
});

test('does not delete foreign-platform media and renames only platform-owned CMS folders', async () => {
  firestore.set('media', 'foreign-asset', {
    platformId: 'portfolio-narcisse',
    publicId: 'portfolio-narcisse/media/file.png',
    secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/foreign.png',
    resourceType: 'image',
    deliveryType: 'upload',
  });
  const foreignDelete = await request('/delete', {
    token: 'admin-token',
    body: { assetId: 'foreign-asset' },
  });
  assert.equal(foreignDelete.status, 404);
  assert.equal(destroyedAssets.length, 0);

  firestore.set('media', 'owned-asset', {
    platformId,
    publicId: `${platformId}/Media/image.png`,
    secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/example.png',
    resourceType: 'image',
    deliveryType: 'upload',
    folder: `${platformId}/Media`,
  });
  const rename = await request('/rename-folder', {
    token: 'admin-token',
    body: { oldFolder: 'Media', newFolder: 'Images' },
  });
  assert.equal(rename.status, 200);
  assert.deepEqual(renamedFolders, [{
    oldFolder: `${platformId}/Media`,
    newFolder: `${platformId}/Images`,
  }]);
  assert.equal(firestore.get('media', 'owned-asset')?.folder, `${platformId}/Images`);
});

test('rejects unauthorized media deletion', async () => {
  const noToken = await request('/delete', { body: { assetId: 'some-asset' } });
  const regularUser = await request('/delete', {
    token: 'regular-token',
    body: { assetId: 'some-asset' },
  });
  assert.equal(noToken.status, 401);
  assert.equal(regularUser.status, 403);
  assert.equal(destroyedAssets.length, 0);
});
