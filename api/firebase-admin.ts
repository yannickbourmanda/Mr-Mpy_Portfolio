import { initializeApp, getApps, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Returns the shared Admin SDK app, initialising it with Application Default
 * Credentials when running on Vercel/Google Cloud.
 */
export function getAdminApp(): App {
  return getApps().length === 0 ? initializeApp() : getApps()[0];
}

/**
 * Returns Firestore for the configured database. Supports a named database so
 * the admin-side routes read the same data as the browser client.
 */
export function getAdminDb() {
  const app = getAdminApp();
  const databaseId =
    process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID;

  return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}
