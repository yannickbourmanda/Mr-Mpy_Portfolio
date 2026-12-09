import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import { getAuth } from 'firebase-admin/auth';
import { getAdminApp, getAdminDb } from '../api/firebase-admin.js';

export const cloudinaryRouter = express.Router();

/**
 * Cloudinary delete/rename operations are destructive and cost-bearing.
 * They must only be callable by an authenticated Firebase administrator.
 */
async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const decoded = await getAuth(getAdminApp()).verifyIdToken(token);
    const userSnapshot = await getAdminDb().doc(`users/${decoded.uid}`).get();
    const role = userSnapshot.exists ? userSnapshot.data()?.role : undefined;

    if (role !== 'admin') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    next();
  } catch (error) {
    console.warn('Cloudinary admin authentication failed:', error);
    res.status(401).json({ error: 'Unauthorized' });
  }
}

cloudinaryRouter.use(requireAdmin);

function readCloudinaryConfig() {
  return {
    cloudName: process.env.VITE_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  };
}

const targetPlatformId = 'portfolio-mpy-nangkere-bertrand';

function isSafePublicId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= 300 && /^[A-Za-z0-9/_.-]+$/.test(value);
}

function isSafeFolder(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= 300
    && !/[\r\n]/.test(value)
    && value.split('/').every((segment) => segment !== '.' && segment !== '..');
}

cloudinaryRouter.post('/delete', async (req, res) => {
  const { publicId } = req.body ?? {};
  const { cloudName, apiKey, apiSecret } = readCloudinaryConfig();

  if (!isSafePublicId(publicId)) {
    res.status(400).json({ error: 'Invalid public id' });
    return;
  }

  if (!publicId.startsWith(`${targetPlatformId}/`)) {
    res.status(404).json({ error: 'Media not found for this platform' });
    return;
  }

  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({ error: 'Cloudinary is not configured' });
    return;
  }

  try {
    const mediaSnapshot = await getAdminDb()
      .collection('media')
      .where('platformId', '==', targetPlatformId)
      .get();
    const ownsMedia = mediaSnapshot.docs.some((media) => media.data().public_id === publicId);
    if (!ownsMedia) {
      res.status(404).json({ error: 'Media not found for this platform' });
      return;
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signatureString = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(signatureString).digest('hex');

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        public_id: publicId,
        api_key: apiKey,
        timestamp,
        signature,
      }),
    });

    // Also try to destroy a video with the same id.
    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/destroy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        public_id: publicId,
        api_key: apiKey,
        timestamp,
        signature,
      }),
    });

    const data = (await response.json()) as Record<string, unknown>;
    res.status(response.ok ? 200 : 502).json(data);
  } catch (error) {
    console.error('Cloudinary delete failed:', error);
    res.status(502).json({ error: 'Cloudinary delete failed' });
  }
});

cloudinaryRouter.post('/rename-folder', async (req, res) => {
  const { oldFolder, newFolder } = req.body ?? {};
  const { cloudName, apiKey, apiSecret } = readCloudinaryConfig();

  if (!isSafeFolder(oldFolder) || !isSafeFolder(newFolder)) {
    res.status(400).json({ error: 'Invalid folder name' });
    return;
  }

  const platformFolder = `${targetPlatformId}/`;
  if (!oldFolder.startsWith(platformFolder) || !newFolder.startsWith(platformFolder)) {
    res.status(404).json({ error: 'Folder not found for this platform' });
    return;
  }

  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({ error: 'Cloudinary is not configured' });
    return;
  }

  try {
    const mediaSnapshot = await getAdminDb()
      .collection('media')
      .where('platformId', '==', targetPlatformId)
      .get();
    const ownsFolder = mediaSnapshot.docs.some((media) => {
      const folder = media.data().folder;
      return typeof folder === 'string'
        && (folder === oldFolder || folder.startsWith(`${oldFolder}/`));
    });
    if (!ownsFolder) {
      res.status(404).json({ error: 'Folder not found for this platform' });
      return;
    }

    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/folders/${encodeURIComponent(oldFolder)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ to_folder: newFolder }),
      }
    );

    const data = (await response.json()) as Record<string, unknown>;
    res.status(response.ok ? 200 : 502).json(data);
  } catch (error) {
    console.error('Cloudinary folder rename failed:', error);
    res.status(502).json({ error: 'Cloudinary folder rename failed' });
  }
});
