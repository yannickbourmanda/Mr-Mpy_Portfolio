import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { v2 as cloudinary } from 'cloudinary';
import type { Firestore } from 'firebase-admin/firestore';
import { getAdminApp, getAdminDb } from '../api/firebase-admin.js';
import { PLATFORM_CONFIG } from './config/platform.js';

const MiB = 1024 * 1024;
const uploadIntentCollection = 'cloudinary_upload_intents';

const filePolicies = {
  jpg: { mimeTypes: ['image/jpeg'], resourceType: 'image', maxBytes: 10 * MiB },
  jpeg: { mimeTypes: ['image/jpeg'], resourceType: 'image', maxBytes: 10 * MiB },
  png: { mimeTypes: ['image/png'], resourceType: 'image', maxBytes: 10 * MiB },
  webp: { mimeTypes: ['image/webp'], resourceType: 'image', maxBytes: 10 * MiB },
  gif: { mimeTypes: ['image/gif'], resourceType: 'image', maxBytes: 10 * MiB },
  mp4: { mimeTypes: ['video/mp4'], resourceType: 'video', maxBytes: 50 * MiB },
  mov: { mimeTypes: ['video/quicktime'], resourceType: 'video', maxBytes: 50 * MiB },
  webm: { mimeTypes: ['video/webm'], resourceType: 'video', maxBytes: 50 * MiB },
  pdf: { mimeTypes: ['application/pdf'], resourceType: 'raw', maxBytes: 10 * MiB },
  doc: { mimeTypes: ['application/msword'], resourceType: 'raw', maxBytes: 20 * MiB },
  docx: { mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'], resourceType: 'raw', maxBytes: 20 * MiB },
  ppt: { mimeTypes: ['application/vnd.ms-powerpoint'], resourceType: 'raw', maxBytes: 20 * MiB },
  pptx: { mimeTypes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'], resourceType: 'raw', maxBytes: 20 * MiB },
  xls: { mimeTypes: ['application/vnd.ms-excel'], resourceType: 'raw', maxBytes: 20 * MiB },
  xlsx: { mimeTypes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], resourceType: 'raw', maxBytes: 20 * MiB },
  zip: { mimeTypes: ['application/zip', 'application/x-zip-compressed'], resourceType: 'raw', maxBytes: 20 * MiB },
} as const;

type FileExtension = keyof typeof filePolicies;
type ResourceType = 'image' | 'video' | 'raw';
type AccessStatus = 'public' | 'restricted';
type DeliveryType = 'upload' | 'authenticated';

interface UploadIntent {
  uid: string;
  platformId: string;
  publicId: string;
  folder: string;
  name: string;
  mimeType: string;
  extension: FileExtension;
  resourceType: ResourceType;
  deliveryType: DeliveryType;
  accessStatus: AccessStatus;
  maxBytes: number;
  expiresAt: Date | { toMillis(): number };
}

interface CloudinaryUploadResult {
  asset_id?: unknown;
  public_id?: unknown;
  resource_type?: unknown;
  version?: unknown;
  signature?: unknown;
}

interface CloudinaryVerifiedAsset {
  asset_id?: unknown;
  public_id?: unknown;
  resource_type?: unknown;
  type?: unknown;
  version?: unknown;
  format?: unknown;
  bytes?: unknown;
  secure_url?: unknown;
  width?: unknown;
  height?: unknown;
  duration?: unknown;
}

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

interface CloudinaryDependencies {
  verifyIdToken(token: string): Promise<{ uid: string }>;
  getDb(): Firestore;
  signRequest(parameters: Record<string, string | number | boolean>, secret: string): string;
  verifyResponse(publicId: string, version: number, signature: string, secret: string): boolean;
  getAssetMetadata(publicId: string, resourceType: ResourceType, deliveryType: DeliveryType): Promise<CloudinaryVerifiedAsset>;
  destroy(publicId: string, resourceType: ResourceType, deliveryType: DeliveryType): Promise<{ result?: string }>;
  renameFolder(oldFolder: string, newFolder: string): Promise<unknown>;
  privateDownloadUrl(publicId: string, format: string, resourceType: ResourceType, deliveryType: DeliveryType, expiresAt: number): string;
  now(): number;
}

function readCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  return cloudName && apiKey && apiSecret ? { cloudName, apiKey, apiSecret } : null;
}

function configureCloudinary(config: CloudinaryConfig) {
  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true,
  });
}

const defaultDependencies: CloudinaryDependencies = {
  async verifyIdToken(token) {
    return getAuth(getAdminApp()).verifyIdToken(token);
  },
  getDb: getAdminDb,
  signRequest: (parameters, secret) => cloudinary.utils.api_sign_request(parameters, secret),
  verifyResponse(publicId, version, signature, secret) {
    const expected = cloudinary.utils.api_sign_request({ public_id: publicId, version }, secret);
    const expectedBytes = Buffer.from(expected, 'hex');
    const actualBytes = Buffer.from(signature, 'hex');
    return expectedBytes.length === actualBytes.length && crypto.timingSafeEqual(expectedBytes, actualBytes);
  },
  async getAssetMetadata(publicId, resourceType, deliveryType) {
    const config = readCloudinaryConfig();
    if (!isCloudinaryConfigValid(config)) throw new Error('Cloudinary is not configured');
    configureCloudinary(config);
    return cloudinary.api.resource(publicId, {
      resource_type: resourceType,
      type: deliveryType,
    });
  },
  async destroy(publicId, resourceType, deliveryType) {
    const config = readCloudinaryConfig();
    if (!isCloudinaryConfigValid(config)) throw new Error('Cloudinary is not configured');
    configureCloudinary(config);
    return cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: deliveryType,
      invalidate: true,
    });
  },
  async renameFolder(oldFolder, newFolder) {
    return cloudinary.api.rename_folder(oldFolder, newFolder);
  },
  privateDownloadUrl(publicId, format, resourceType, deliveryType, expiresAt) {
    return cloudinary.utils.private_download_url(publicId, format, {
      resource_type: resourceType,
      type: deliveryType,
      expires_at: expiresAt,
      attachment: true,
    });
  },
  now: Date.now,
};

function normalizeFolder(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 200 || /[\r\n]/.test(value)) return null;
  const segments = value.trim().replace(/^\/+|\/+$/g, '').split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..')) return null;
  const safeSegments = segments.map((segment) => segment.replace(/[?&#%<>\\ :"]/g, '_'));
  const relative = safeSegments.join('/');
  const platformPrefix = `${PLATFORM_CONFIG.id}/`;
  return relative === PLATFORM_CONFIG.id || relative.startsWith(platformPrefix)
    ? relative
    : `${platformPrefix}${relative}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function timestampMilliseconds(value: unknown): number | undefined {
  if (value instanceof Date) return value.getTime();
  if (isRecord(value) && typeof value.toMillis === 'function') {
    const milliseconds = (value as { toMillis(): number }).toMillis();
    return typeof milliseconds === 'number' ? milliseconds : undefined;
  }
  return undefined;
}

function getFilePolicy(fileName: unknown, mimeType: unknown) {
  if (
    typeof fileName !== 'string'
    || fileName.length < 1
    || fileName.length > 255
    || /[\\/\u0000-\u001f]/.test(fileName)
  ) return null;
  const extensionStart = fileName.lastIndexOf('.');
  if (extensionStart <= 0 || extensionStart === fileName.length - 1) return null;
  const extension = fileName.slice(extensionStart + 1).toLowerCase() as FileExtension;
  if (!Object.prototype.hasOwnProperty.call(filePolicies, extension)) return null;
  const policy = filePolicies[extension];
  if (typeof mimeType !== 'string' || !policy.mimeTypes.includes(mimeType as never)) return null;
  return { extension, ...policy };
}

function isCloudinaryConfigValid(config: CloudinaryConfig | null): config is CloudinaryConfig {
  return config !== null && /^[a-zA-Z0-9_-]+$/.test(config.cloudName);
}

async function requireAdmin(
  dependencies: CloudinaryDependencies,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  let decoded: { uid: string };
  try {
    decoded = await dependencies.verifyIdToken(token);
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const userSnapshot = await dependencies.getDb().collection('users').doc(decoded.uid).get();
    if (!userSnapshot.exists || userSnapshot.data()?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    res.locals.userUid = decoded.uid;
    next();
  } catch (error) {
    console.error('Cloudinary admin authorization could not be checked:', error);
    res.status(503).json({ error: 'Authorization service unavailable' });
  }
}

function hasAssetReference(value: unknown, secureUrl: string, publicId: string): boolean {
  if (typeof value === 'string') return value === publicId || value.includes(publicId) || value.includes(secureUrl);
  if (Array.isArray(value)) return value.some((item) => hasAssetReference(item, secureUrl, publicId));
  if (isRecord(value)) return Object.values(value).some((item) => hasAssetReference(item, secureUrl, publicId));
  return false;
}

async function isAssetReferenced(db: Firestore, secureUrl: string, publicId: string): Promise<boolean> {
  const collections = [
    'homepage',
    'about',
    'settings',
    'projects',
    'articles',
    'services',
    'publications',
    'contact_page',
    'social_links',
  ];

  for (const collectionName of collections) {
    const snapshot = await db.collection(collectionName)
      .where('platformId', '==', PLATFORM_CONFIG.id)
      .get();
    if (snapshot.docs.some((document) => hasAssetReference(document.data(), secureUrl, publicId))) {
      return true;
    }
  }
  return false;
}

export function createCloudinaryRouter(
  dependencies: CloudinaryDependencies = defaultDependencies,
) {
  const router = express.Router();
  router.use((req, res, next) => void requireAdmin(dependencies, req, res, next));

  router.post('/upload/sign', async (req, res) => {
    if (!isRecord(req.body)) {
      res.status(400).json({ error: 'Invalid upload request' });
      return;
    }
    const { fileName, mimeType, sizeBytes, accessStatus } = req.body;
    const filePolicy = getFilePolicy(fileName, mimeType);
    const folder = normalizeFolder(req.body.folder);
    const config = readCloudinaryConfig();

    if (
      typeof fileName !== 'string'
      || typeof mimeType !== 'string'
      || !filePolicy
      || !folder
      || typeof sizeBytes !== 'number'
      || !Number.isSafeInteger(sizeBytes)
      || sizeBytes < 1
    ) {
      res.status(400).json({ error: 'Unsupported file name, MIME type, size, or folder' });
      return;
    }
    if (sizeBytes > filePolicy.maxBytes) {
      res.status(413).json({ error: `File exceeds the ${Math.floor(filePolicy.maxBytes / MiB)} MiB limit` });
      return;
    }
    if (accessStatus !== undefined && accessStatus !== 'public' && accessStatus !== 'restricted') {
      res.status(400).json({ error: 'Invalid access status' });
      return;
    }
    const access: AccessStatus = accessStatus === 'restricted' ? 'restricted' : 'public';
    if (access === 'restricted' && filePolicy.resourceType !== 'raw') {
      res.status(400).json({ error: 'Restricted delivery is supported for documents only' });
      return;
    }
    if (!isCloudinaryConfigValid(config)) {
      res.status(503).json({ error: 'Cloudinary is not configured' });
      return;
    }

    const uid = res.locals.userUid as string;
    const intentId = crypto.randomUUID();
    const publicId = `${folder}/${crypto.randomUUID()}${filePolicy.resourceType === 'raw' ? `.${filePolicy.extension}` : ''}`;
    const deliveryType: DeliveryType = access === 'restricted' ? 'authenticated' : 'upload';
    const now = dependencies.now();
    const expiresAt = now + 60 * 60 * 1000;
    const context = `platform_id=${PLATFORM_CONFIG.id}|owner_uid=${uid}|upload_intent=${intentId}`;
    const parameters = {
      context,
      overwrite: false,
      public_id: publicId,
      timestamp: Math.floor(now / 1000),
    };

    try {
      await dependencies.getDb().collection(uploadIntentCollection).doc(intentId).create({
        uid,
        platformId: PLATFORM_CONFIG.id,
        publicId,
        folder,
        name: fileName,
        mimeType,
        extension: filePolicy.extension,
        resourceType: filePolicy.resourceType,
        deliveryType,
        accessStatus: access,
        maxBytes: filePolicy.maxBytes,
        expiresAt: new Date(expiresAt),
      } satisfies UploadIntent);
      const signature = dependencies.signRequest(parameters, config.apiSecret);
      const deliveryPath = deliveryType === 'upload' ? '' : `/${deliveryType}`;
      res.json({
        cloudName: config.cloudName,
        apiKey: config.apiKey,
        signature,
        timestamp: parameters.timestamp,
        parameters,
        intentId,
        publicId,
        resourceType: filePolicy.resourceType,
        deliveryType,
        maxBytes: filePolicy.maxBytes,
        uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloudName}/${filePolicy.resourceType}${deliveryPath}/upload`,
      });
    } catch (error) {
      console.error('Cloudinary upload signing failed:', error);
      res.status(503).json({ error: 'Unable to prepare the upload' });
    }
  });

  router.post('/upload/complete', async (req, res) => {
    if (!isRecord(req.body) || typeof req.body.intentId !== 'string' || !isRecord(req.body.result)) {
      res.status(400).json({ error: 'Invalid upload completion request' });
      return;
    }

    const db = dependencies.getDb();
    const config = readCloudinaryConfig();
    if (!isCloudinaryConfigValid(config)) {
      res.status(503).json({ error: 'Cloudinary is not configured' });
      return;
    }

    const intentRef = db.collection(uploadIntentCollection).doc(req.body.intentId);
    try {
      const intentSnapshot = await intentRef.get();
      if (!intentSnapshot.exists) {
        const result = req.body.result as CloudinaryUploadResult;
        const uid = res.locals.userUid as string;
        const existingAssetId = result.asset_id;
        const publicId = result.public_id;
        const version = result.version;
        const signature = result.signature;
        if (
          typeof existingAssetId === 'string'
          && typeof publicId === 'string'
          && Number.isSafeInteger(version)
          && typeof signature === 'string'
          && /^[a-f0-9]{40}$/i.test(signature)
          && dependencies.verifyResponse(publicId, version as number, signature, config.apiSecret)
        ) {
          const existingMedia = await db.collection('media').doc(existingAssetId).get();
          const media = existingMedia.data();
          if (
            existingMedia.exists
            && media?.uploadIntentId === req.body.intentId
            && media?.ownerUid === uid
            && media?.platformId === PLATFORM_CONFIG.id
          ) {
            res.json(media);
            return;
          }
        }
        res.status(404).json({ error: 'Upload intent not found' });
        return;
      }
      const intent = intentSnapshot.data() as UploadIntent;
      const uid = res.locals.userUid as string;
      if (intent.platformId !== PLATFORM_CONFIG.id || intent.uid !== uid) {
        res.status(404).json({ error: 'Upload intent not found' });
        return;
      }

      const result = req.body.result as CloudinaryUploadResult;
      const version = result.version;
      const responseSignature = result.signature;
      const validResponseShape = typeof result.asset_id === 'string'
        && typeof result.public_id === 'string'
        && typeof result.resource_type === 'string'
        && Number.isSafeInteger(version)
        && typeof responseSignature === 'string'
        && /^[a-f0-9]{40}$/i.test(responseSignature);
      if (!validResponseShape || result.public_id !== intent.publicId || result.resource_type !== intent.resourceType) {
        res.status(400).json({ error: 'Cloudinary upload response does not match the signed request' });
        return;
      }

      const responseVerified = dependencies.verifyResponse(
        intent.publicId,
        version as number,
        responseSignature as string,
        config.apiSecret,
      );
      if (!responseVerified) {
        res.status(400).json({ error: 'Invalid Cloudinary upload signature' });
        return;
      }
      const intentExpiresAt = timestampMilliseconds(intent.expiresAt);
      if (intentExpiresAt === undefined || intentExpiresAt < dependencies.now()) {
        try {
          await dependencies.destroy(intent.publicId, intent.resourceType, intent.deliveryType);
        } catch (cleanupError) {
          console.error('Expired Cloudinary upload cleanup failed:', cleanupError);
        }
        await intentRef.delete();
        res.status(410).json({ error: 'Upload intent has expired' });
        return;
      }

      const verifiedAsset = await dependencies.getAssetMetadata(
        intent.publicId,
        intent.resourceType,
        intent.deliveryType,
      );
      if (
        verifiedAsset.public_id !== intent.publicId
        || verifiedAsset.resource_type !== intent.resourceType
        || verifiedAsset.type !== intent.deliveryType
        || verifiedAsset.version !== version
        || verifiedAsset.asset_id !== result.asset_id
        || typeof verifiedAsset.format !== 'string'
        || typeof verifiedAsset.bytes !== 'number'
        || !Number.isSafeInteger(verifiedAsset.bytes)
        || typeof verifiedAsset.secure_url !== 'string'
      ) {
        res.status(400).json({ error: 'Cloudinary asset metadata does not match the signed upload' });
        return;
      }

      const normalizedFormat = verifiedAsset.format === 'jpeg' ? 'jpg' : verifiedAsset.format;
      const expectedFormat = intent.extension === 'jpeg' ? 'jpg' : intent.extension;
      const validSize = verifiedAsset.bytes > 0 && verifiedAsset.bytes <= intent.maxBytes;
      if (normalizedFormat !== expectedFormat || !validSize) {
        try {
          await dependencies.destroy(intent.publicId, intent.resourceType, intent.deliveryType);
        } catch (cleanupError) {
          console.error('Rejected Cloudinary upload cleanup failed:', cleanupError);
        }
        res.status(!validSize ? 413 : 400).json({
          error: !validSize ? 'Uploaded file exceeds the allowed size' : 'Uploaded format does not match its file extension',
        });
        return;
      }

      const parsedUrl = new URL(verifiedAsset.secure_url);
      const expectedPath = `/${config.cloudName}/${intent.resourceType}/${intent.deliveryType}/v${version}/${intent.publicId}`;
      const actualPath = decodeURIComponent(parsedUrl.pathname);
      const expectedAssetPath = intent.resourceType === 'raw'
        ? expectedPath
        : `${expectedPath}.${normalizedFormat}`;
      if (
        parsedUrl.protocol !== 'https:'
        || parsedUrl.hostname !== 'res.cloudinary.com'
        || parsedUrl.search
        || parsedUrl.hash
        || (actualPath !== expectedAssetPath && !(
          intent.accessStatus === 'restricted'
          && actualPath.replace(/\/s--[A-Za-z0-9_-]+--(?=\/)/, '') === expectedAssetPath
        ))
      ) {
        res.status(400).json({ error: 'Cloudinary returned an unexpected delivery URL' });
        return;
      }
      const storedSecureUrl = intent.accessStatus === 'restricted'
        ? `${parsedUrl.origin}${expectedAssetPath}`
        : verifiedAsset.secure_url;

      const assetId = verifiedAsset.asset_id as string;
      const mediaRef = db.collection('media').doc(assetId);
      const existingMedia = await mediaRef.get();
      if (existingMedia.exists) {
        const existing = existingMedia.data();
        if (
          existing?.publicId === intent.publicId
          && existing?.platformId === PLATFORM_CONFIG.id
          && existing?.ownerUid === uid
        ) {
          await intentRef.delete();
          res.json(existing);
          return;
        }
        res.status(409).json({ error: 'Cloudinary asset ID already exists' });
        return;
      }

      const media = {
        assetId,
        publicId: intent.publicId,
        secureUrl: storedSecureUrl,
        secure_url: storedSecureUrl,
        resourceType: intent.resourceType,
        resource_type: intent.resourceType,
        deliveryType: intent.deliveryType,
        format: normalizedFormat,
        bytes: verifiedAsset.bytes,
        mimeType: intent.mimeType,
        folder: intent.folder,
        name: intent.name,
        platformId: PLATFORM_CONFIG.id,
        accessStatus: intent.accessStatus,
        ownerUid: uid,
        uploadIntentId: req.body.intentId,
        createdAt: new Date(dependencies.now()),
        width: typeof verifiedAsset.width === 'number' ? verifiedAsset.width : 0,
        height: typeof verifiedAsset.height === 'number' ? verifiedAsset.height : 0,
        ...(typeof verifiedAsset.duration === 'number' ? { duration: verifiedAsset.duration } : {}),
        url: storedSecureUrl,
        type: intent.mimeType,
        size: verifiedAsset.bytes,
      };

      await mediaRef.create(media);
      await intentRef.delete();
      res.status(201).json(media);
    } catch (error) {
      console.error('Cloudinary upload completion failed:', error);
      res.status(503).json({ error: 'Unable to save uploaded media metadata' });
    }
  });

  router.get('/media/:assetId/download', async (req, res) => {
    const assetId = req.params.assetId;
    if (!assetId || assetId.length > 255) {
      res.status(400).json({ error: 'Invalid asset ID' });
      return;
    }
    const config = readCloudinaryConfig();
    if (!isCloudinaryConfigValid(config)) {
      res.status(503).json({ error: 'Cloudinary is not configured' });
      return;
    }

    try {
      const snapshot = await dependencies.getDb().collection('media').doc(assetId).get();
      if (!snapshot.exists) {
        res.status(404).json({ error: 'Media not found' });
        return;
      }
      const media = snapshot.data();
      if (
        media?.platformId !== PLATFORM_CONFIG.id
        || media?.accessStatus !== 'restricted'
        || media?.resourceType !== 'raw'
        || media?.deliveryType !== 'authenticated'
        || typeof media?.publicId !== 'string'
        || typeof media?.format !== 'string'
      ) {
        res.status(404).json({ error: 'Restricted document not found' });
        return;
      }

      const expiresAt = Math.floor(dependencies.now() / 1000) + 5 * 60;
      configureCloudinary(config);
      res.json({
        url: dependencies.privateDownloadUrl(
          media.publicId,
          media.format,
          media.resourceType,
          media.deliveryType,
          expiresAt,
        ),
        expiresAt,
      });
    } catch (error) {
      console.error('Restricted Cloudinary download link failed:', error);
      res.status(503).json({ error: 'Unable to prepare the restricted download' });
    }
  });

  router.post('/delete', async (req, res) => {
    const assetId = req.body?.assetId;
    if (typeof assetId !== 'string' || assetId.length < 1 || assetId.length > 255) {
      res.status(400).json({ error: 'Invalid asset ID' });
      return;
    }
    const config = readCloudinaryConfig();
    if (!isCloudinaryConfigValid(config)) {
      res.status(503).json({ error: 'Cloudinary is not configured' });
      return;
    }

    const db = dependencies.getDb();
    const mediaRef = db.collection('media').doc(assetId);
    try {
      const snapshot = await mediaRef.get();
      if (!snapshot.exists || snapshot.data()?.platformId !== PLATFORM_CONFIG.id) {
        res.status(404).json({ error: 'Media not found for this platform' });
        return;
      }
      const media = snapshot.data();
      const publicId = media?.publicId ?? media?.public_id;
      const resourceType = media?.resourceType ?? media?.resource_type;
      const deliveryType = media?.deliveryType ?? 'upload';
      const secureUrl = media?.secureUrl ?? media?.secure_url ?? media?.url;
      if (
        typeof publicId !== 'string'
        || !publicId.startsWith(`${PLATFORM_CONFIG.id}/`)
        || !['image', 'video', 'raw'].includes(resourceType)
        || !['upload', 'authenticated'].includes(deliveryType)
        || typeof secureUrl !== 'string'
      ) {
        res.status(400).json({ error: 'Media record is invalid' });
        return;
      }
      if (await isAssetReferenced(db, secureUrl, publicId)) {
        res.status(409).json({ error: 'Media is still referenced by content. Remove or replace those references first.' });
        return;
      }

      configureCloudinary(config);
      const result = await dependencies.destroy(
        publicId,
        resourceType as ResourceType,
        deliveryType as DeliveryType,
      );
      if (result.result !== 'ok' && result.result !== 'not found') {
        res.status(502).json({ error: 'Cloudinary could not delete the media' });
        return;
      }
      await mediaRef.delete();
      res.json({ status: 'ok' });
    } catch (error) {
      console.error('Cloudinary media deletion failed:', error);
      res.status(502).json({ error: 'Cloudinary media deletion failed' });
    }
  });

  router.post('/rename-folder', async (req, res) => {
    const oldFolder = normalizeFolder(req.body?.oldFolder);
    const newFolder = normalizeFolder(req.body?.newFolder);
    const config = readCloudinaryConfig();
    if (!oldFolder || !newFolder || oldFolder === newFolder) {
      res.status(400).json({ error: 'Invalid folder name' });
      return;
    }
    if (!isCloudinaryConfigValid(config)) {
      res.status(503).json({ error: 'Cloudinary is not configured' });
      return;
    }

    try {
      const db = dependencies.getDb();
      const snapshot = await db.collection('media')
        .where('platformId', '==', PLATFORM_CONFIG.id)
        .get();
      const matchingDocs = snapshot.docs.filter((document) => {
        const folder = document.data().folder;
        return typeof folder === 'string'
          && (folder === oldFolder || folder.startsWith(`${oldFolder}/`));
      });
      if (matchingDocs.length === 0) {
        res.status(404).json({ error: 'Folder not found for this platform' });
        return;
      }

      configureCloudinary(config);
      await dependencies.renameFolder(oldFolder, newFolder);
      for (const document of matchingDocs) {
        const folder = document.data().folder as string;
        await document.ref.update({ folder: `${newFolder}${folder.slice(oldFolder.length)}` });
      }
      res.json({ status: 'ok', updated: matchingDocs.length });
    } catch (error) {
      console.error('Cloudinary folder rename failed:', error);
      res.status(502).json({ error: 'Cloudinary folder rename failed' });
    }
  });

  return router;
}

export const cloudinaryRouter = createCloudinaryRouter();
