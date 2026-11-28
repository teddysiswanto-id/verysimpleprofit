import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { env } from "../env";

let app: App | undefined;

/** FIREBASE_SERVICE_ACCOUNT_JSON boleh berisi JSON mentah atau base64 dari JSON. */
function serviceAccount() {
  const raw = env().FIREBASE_SERVICE_ACCOUNT_JSON.trim();
  const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  return JSON.parse(json);
}

export function adminAuth(): Auth {
  app ??= getApps()[0] ?? initializeApp({ credential: cert(serviceAccount()) });
  return getAuth(app);
}
