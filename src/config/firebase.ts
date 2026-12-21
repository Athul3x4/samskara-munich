// Firebase wiring for the "Join us" form.
//
// The config values below are PUBLIC by design (a web app config identifies
// the project; it is not a secret). They are committed to the repo on purpose,
// like the legacy window.SAMSKARA_FIREBASE object.
//
// Currently null → the join form keeps the legacy mailto fallback
// (samskara.germany@gmail.com). To switch to Firestore:
//   1. Firebase console → add a Web app → copy the config object.
//   2. Paste it below.
//   3. Deploy the security rules: firebase deploy --only firestore:rules
//      (firestore.rules at the repo root allows create-only /joinRequests).
// Until then nothing changes for users.

import type { FirebaseApp } from '@firebase/app';
import type { JoinData } from '../types';
import type { EventRegistration } from '../lib/eventReg';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIREBASE_CONFIG: FirebaseWebConfig | null = null;

let app: FirebaseApp | null = null;

/**
 * Stores one join request in Firestore (collection `joinRequests`,
 * create-only per firestore.rules). The SDK is loaded lazily so the main
 * bundle stays small — the dynamic import only happens on submit when a
 * config exists.
 */
export async function saveJoinRequest(data: JoinData): Promise<void> {
  if (!FIREBASE_CONFIG) {
    throw new Error('FIREBASE_CONFIG is null — set it in src/config/firebase.ts to enable Firestore.');
  }
  const [{ initializeApp }, { getFirestore, collection, addDoc, serverTimestamp }] =
    await Promise.all([import('@firebase/app'), import('@firebase/firestore')]);
  app = app ?? initializeApp(FIREBASE_CONFIG);
  await addDoc(collection(getFirestore(app), 'joinRequests'), {
    ...data,
    status: 'new',
    createdAt: serverTimestamp(),
  });
}

/**
 * Stores one event registration in Firestore (collection
 * `eventRegistrations`, create-only per firestore.rules). Same lazy-SDK
 * pattern as saveJoinRequest.
 */
export async function saveEventRegistration(data: EventRegistration): Promise<void> {
  if (!FIREBASE_CONFIG) {
    throw new Error('FIREBASE_CONFIG is null — set it in src/config/firebase.ts to enable Firestore.');
  }
  const [{ initializeApp }, { getFirestore, collection, addDoc, serverTimestamp }] =
    await Promise.all([import('@firebase/app'), import('@firebase/firestore')]);
  app = app ?? initializeApp(FIREBASE_CONFIG);
  await addDoc(collection(getFirestore(app), 'eventRegistrations'), {
    ...data,
    status: 'new',
    createdAt: serverTimestamp(),
  });
}