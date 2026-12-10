import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
  type AppOptions,
  type ServiceAccount,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Returns the shared Admin SDK app using an explicitly supplied service
 * account when present, or Application Default Credentials in trusted hosts.
 */
export function getAdminApp(): App {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const existingApp = getApps()[0];

  if (existingApp) {
    if (projectId && existingApp.options.projectId !== projectId) {
      throw new Error("Firebase Admin project does not match FIREBASE_PROJECT_ID.");
    }
    return existingApp;
  }

  const options: AppOptions = { credential: applicationDefault() };
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountJson) {
    let account: unknown;
    try {
      account = JSON.parse(serviceAccountJson);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON.");
    }

    if (
      typeof account !== "object"
      || account === null
      || !("project_id" in account)
      || typeof account.project_id !== "string"
      || account.project_id.trim().length === 0
      || !("client_email" in account)
      || typeof account.client_email !== "string"
      || account.client_email.trim().length === 0
      || !("private_key" in account)
      || typeof account.private_key !== "string"
      || account.private_key.trim().length === 0
    ) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is missing required service-account fields.");
    }

    if (projectId && account.project_id !== projectId) {
      throw new Error("Firebase service-account project does not match FIREBASE_PROJECT_ID.");
    }

    const serviceAccount: ServiceAccount = {
      projectId: account.project_id,
      clientEmail: account.client_email,
      privateKey: account.private_key,
    };
    options.credential = cert(serviceAccount);
    options.projectId = projectId || account.project_id;
  } else if (projectId) {
    options.projectId = projectId;
  }

  return initializeApp(options);
}

/**
 * Returns Firestore for the configured database. Supports a named database so
 * the admin-side routes read the same data as the browser client.
 */
export function getAdminDb() {
  const app = getAdminApp();
  const databaseId = process.env.FIREBASE_DATABASE_ID?.trim();

  return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}
