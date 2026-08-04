// src/firebase.js
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Every value falls back to "" so a missing .env NEVER throws at import time
// (which would white-screen the whole app before React even mounts).
const firebaseConfig = {
  apiKey: import.meta.env?.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env?.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env?.VITE_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app;
try {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
} catch (e) {
  console.warn("Firebase init failed — check your .env values:", e?.message);
}

// getAuth/getFirestore can throw if config is invalid; guard so import never
// crashes the whole app bundle.
export let auth;
export let db;
try {
  auth = getAuth(app);
  db = getFirestore(app);
} catch (e) {
  console.warn("Firebase services unavailable:", e?.message);
  auth = null;
  db = null;
}

export default app;
