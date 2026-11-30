import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore as firebaseGetFirestore, setDoc, doc, collection, serverTimestamp } from 'firebase/firestore';
import type { FirebaseApp } from 'firebase/app';
import type { RegistroTitular, RegistroSalud } from './types';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
};

let app: FirebaseApp | null = null;
let _db: any = null;

export const isFirebaseConfigured = (): boolean => {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
};

export function getFirebaseApp() {
  if (!isFirebaseConfigured()) return null;
  if (!app) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  return app;
}

export function getFirestore() {
  if (!isFirebaseConfigured()) return null;
  if (!_db) {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) return null;
    _db = firebaseGetFirestore(firebaseApp);
  }
  return _db;
}

// --- Facilitades (opcionales) ---
export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

export async function guardarTitular(titular: RegistroTitular): Promise<SaveResult> {
  const dbLocal = getFirestore();
  if (!dbLocal) {
    return { ok: false, error: 'Firebase no configurado' };
  }
  try {
    await setDoc(doc(collection(dbLocal, 'registros_titulares'), titular.fichaNumero), {
      ...titular,
      _savedAt: serverTimestamp(),
    });
    return { ok: true, id: titular.fichaNumero };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

export function guardarSalud(salud: RegistroSalud): SaveResult {
  const dbLocal = getFirestore();
  if (!dbLocal) {
    return { ok: false, error: 'Firebase no configurado' };
  }
  const collectionRef = collection(dbLocal, 'registros_salud');
  const docRef = doc(collectionRef, salud.id);
  setDoc(docRef, { ...salud, _savedAt: serverTimestamp() })
    .then(() => ({ ok: true, id: salud.id }))
    .catch((err) => ({ ok: false, error: (err as Error).message }));
  return { ok: true, id: salud.id };
}
