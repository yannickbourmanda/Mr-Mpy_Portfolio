import { auth, db } from '../config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { PLATFORM_CONFIG } from '../config/platform';

type CloudinaryAccessStatus = 'public' | 'restricted';

export interface CloudinaryMedia {
  id?: string;
  assetId: string;
  secure_url: string;
  secureUrl: string;
  public_id: string;
  publicId: string;
  resource_type: 'image' | 'video' | 'raw';
  resourceType: 'image' | 'video' | 'raw';
  width: number;
  height: number;
  duration?: number;
  format: string;
  bytes: number;
  createdAt: Date | { seconds: number };
  folder: string;
  name: string;
  platformId: string;
  accessStatus: CloudinaryAccessStatus;
  ownerUid: string;
  mimeType: string;
  deliveryType: 'upload' | 'authenticated';
  url?: string;
  type?: string;
  size?: number;
}

interface SignedUpload {
  cloudName: string;
  apiKey: string;
  signature: string;
  timestamp: number;
  parameters: Record<string, string | number | boolean>;
  intentId: string;
  publicId: string;
  resourceType: 'image' | 'video' | 'raw';
  deliveryType: 'upload' | 'authenticated';
  uploadUrl: string;
}

async function authorizationHeaders(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('You must be signed in as an administrator to manage media.');
  return { Authorization: `Bearer ${token}` };
}

async function responseError(response: Response, action: string): Promise<Error> {
  let message = `${action} failed (HTTP ${response.status}).`;
  try {
    const body = await response.json() as { error?: unknown };
    if (typeof body.error === 'string') message = body.error;
  } catch {
    // Keep the HTTP status as the actionable error when the API response is not JSON.
  }
  return new Error(message);
}

export const uploadToCloudinary = async (
  file: File,
  folder: string = 'Media',
  onProgress?: (progress: number) => void,
  accessStatus: CloudinaryAccessStatus = 'public',
): Promise<CloudinaryMedia> => {
  const headers = await authorizationHeaders();
  const signingResponse = await fetch('/api/cloudinary/upload/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      folder,
      accessStatus,
    }),
  });
  if (!signingResponse.ok) throw await responseError(signingResponse, 'Cloudinary upload signing');

  const signedUpload = await signingResponse.json() as SignedUpload;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signedUpload.apiKey);
  formData.append('signature', signedUpload.signature);
  for (const [key, value] of Object.entries(signedUpload.parameters)) {
    formData.append(key, String(value));
  }

  const uploadResponse = await new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', signedUpload.uploadUrl, true);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        try {
          const body = JSON.parse(xhr.responseText) as { error?: { message?: unknown } };
          const message = typeof body.error?.message === 'string'
            ? body.error.message
            : `Cloudinary upload failed (HTTP ${xhr.status}).`;
          reject(new Error(message));
        } catch {
          reject(new Error(`Cloudinary upload failed (HTTP ${xhr.status}).`));
        }
        return;
      }
      try {
        const body: unknown = JSON.parse(xhr.responseText);
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
          reject(new Error('Cloudinary returned an invalid upload response.'));
          return;
        }
        resolve(body as Record<string, unknown>);
      } catch {
        reject(new Error('Cloudinary returned an invalid upload response.'));
      }
    };
    xhr.onerror = () => reject(new Error('Network error during Cloudinary upload.'));
    xhr.onabort = () => reject(new Error('Cloudinary upload was cancelled.'));
    xhr.send(formData);
  });

  const completionResponse = await fetch('/api/cloudinary/upload/complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ intentId: signedUpload.intentId, result: uploadResponse }),
  });
  if (!completionResponse.ok) throw await responseError(completionResponse, 'Cloudinary upload verification');
  if (onProgress) onProgress(100);
  return await completionResponse.json() as CloudinaryMedia;
};

export const getRestrictedDownloadUrl = async (assetId: string): Promise<string> => {
  const response = await fetch(`/api/cloudinary/media/${encodeURIComponent(assetId)}/download`, {
    headers: await authorizationHeaders(),
  });
  if (!response.ok) throw await responseError(response, 'Restricted document download');
  const body = await response.json() as { url?: unknown };
  if (typeof body.url !== 'string') throw new Error('The restricted download URL is missing.');
  return body.url;
};

export const deleteCloudinaryMedia = async (id: string) => {
  const response = await fetch('/api/cloudinary/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authorizationHeaders()) },
    body: JSON.stringify({ assetId: id }),
  });
  if (!response.ok) throw await responseError(response, 'Cloudinary deletion');
};

export const renameCloudinaryFolder = async (oldFolder: string, newFolder: string) => {
  const response = await fetch('/api/cloudinary/rename-folder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authorizationHeaders()) },
    body: JSON.stringify({ oldFolder, newFolder }),
  });
  if (!response.ok) throw await responseError(response, 'Cloudinary folder rename');
};

export const deleteCloudinaryMediaByUrl = async (url: string) => {
  let snapshot = await getDocs(query(
    collection(db, 'media'),
    where('platformId', '==', PLATFORM_CONFIG.id),
    where('secure_url', '==', url),
  ));
  if (snapshot.empty) {
    snapshot = await getDocs(query(
      collection(db, 'media'),
      where('platformId', '==', PLATFORM_CONFIG.id),
      where('url', '==', url),
    ));
  }
  for (const media of snapshot.docs) {
    await deleteCloudinaryMedia(media.id);
  }
};
