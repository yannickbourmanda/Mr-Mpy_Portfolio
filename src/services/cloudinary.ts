import { auth, db } from '../config/firebase';
import { collection, addDoc, serverTimestamp, doc, deleteDoc, getDoc, getDocs, query, where, updateDoc } from 'firebase/firestore';
import { PLATFORM_CONFIG } from '../config/platform';

async function authorizationHeaders(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface CloudinaryMedia {
  id?: string;
  secure_url: string;
  public_id: string;
  asset_id: string;
  resource_type: string;
  width: number;
  height: number;
  duration?: number;
  format: string;
  bytes: number;
  createdAt: any;
  folder: string;
  name: string; // to keep original name
  platformId: string;
  // Legacy fields so the UI doesn't crash if it expects them
  url?: string;
  type?: string;
  size?: number;
}

export const uploadToCloudinary = async (
  file: File,
  folder: string = 'Media',
  onProgress?: (progress: number) => void
): Promise<CloudinaryMedia> => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  
  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary configuration is missing. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env");
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;
  
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  let cleanFolder = folder.replace(/^\/|\/$/g, '').trim() || 'Media';
  // Cloudinary doesn't like certain characters in folder names
  cleanFolder = cleanFolder.replace(/[?&#%<>\\ \:]/g, '_');
  if (cleanFolder !== PLATFORM_CONFIG.id && !cleanFolder.startsWith(`${PLATFORM_CONFIG.id}/`)) {
    cleanFolder = `${PLATFORM_CONFIG.id}/${cleanFolder}`;
  }
  formData.append('folder', cleanFolder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    
    xhr.onload = async () => {
      if (xhr.status === 200) {
        try {
          const response = JSON.parse(xhr.responseText);
          
          const mediaDoc: CloudinaryMedia = {
            secure_url: response.secure_url,
            public_id: response.public_id,
            asset_id: response.asset_id,
            resource_type: response.resource_type,
            width: response.width || 0,
            height: response.height || 0,
            duration: response.duration || 0,
            format: response.format || file.name.split('.').pop() || '',
            bytes: response.bytes || file.size,
            createdAt: serverTimestamp(),
            folder: cleanFolder,
            name: file.name,
            platformId: PLATFORM_CONFIG.id,
            
            // Legacy fallbacks
            url: response.secure_url,
            type: response.resource_type === 'image' ? `image/${response.format}` : response.resource_type === 'video' ? `video/${response.format}` : `application/${response.format}`,
            size: response.bytes || file.size
          };
          
          const docRef = await addDoc(collection(db, 'media'), mediaDoc);
          resolve({ id: docRef.id, ...mediaDoc, createdAt: new Date() });
        } catch (err) {
          reject(err);
        }
      } else {
        try {
          const errResponse = JSON.parse(xhr.responseText);
          reject(new Error(`Cloudinary upload failed: ${errResponse.error?.message || xhr.statusText}`));
        } catch {
          reject(new Error(`Cloudinary upload failed: ${xhr.statusText}`));
        }
      }
    };
    
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
};

export const deleteCloudinaryMedia = async (id: string, publicId?: string) => {
  const metadata = await getDoc(doc(db, 'media', id));
  if (!metadata.exists() || metadata.data().platformId !== PLATFORM_CONFIG.id) {
    throw new Error('Media record not found for this platform.');
  }

  if (publicId) {
    const response = await fetch('/api/cloudinary/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(await authorizationHeaders()) },
      body: JSON.stringify({ publicId })
    });
    if (!response.ok) throw new Error(`Cloudinary deletion failed (HTTP ${response.status}).`);
  }

  await deleteDoc(doc(db, 'media', id));
};

export const renameCloudinaryFolder = async (oldFolder: string, newFolder: string) => {
  const normalizeFolder = (value: string) => value
    .replace(/^\/|\/$/g, '')
    .trim()
    .replace(/[?&#%<>\\ \:]/g, '_');
  oldFolder = normalizeFolder(oldFolder);
  newFolder = normalizeFolder(newFolder);

  const snapshot = await getDocs(query(collection(db, 'media'), where('platformId', '==', PLATFORM_CONFIG.id)));
  const matchingDocs = snapshot.docs.filter((document) => {
    const folder = document.data().folder;
    return typeof folder === 'string'
      && (folder === oldFolder || folder.startsWith(`${oldFolder}/`));
  });
  if (matchingDocs.length === 0) return;

  const response = await fetch('/api/cloudinary/rename-folder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authorizationHeaders()) },
    body: JSON.stringify({ oldFolder, newFolder })
  });
  if (!response.ok) throw new Error(`Cloudinary folder rename failed (HTTP ${response.status}).`);

  const updates = matchingDocs.map(async (document) => {
    const updatedFolder = document.data().folder.replace(oldFolder, newFolder);
    await updateDoc(doc(db, 'media', document.id), { folder: updatedFolder });
  });
  await Promise.all(updates);
};

export const deleteCloudinaryMediaByUrl = async (url: string) => {
  const findByUrl = async (field: 'secure_url' | 'url') => getDocs(query(
    collection(db, 'media'),
    where('platformId', '==', PLATFORM_CONFIG.id),
    where(field, '==', url),
  ));

  let snapshot = await findByUrl('secure_url');
  if (snapshot.empty) snapshot = await findByUrl('url');

  for (const media of snapshot.docs) {
    await deleteCloudinaryMedia(media.id, media.data().public_id);
  }
};
