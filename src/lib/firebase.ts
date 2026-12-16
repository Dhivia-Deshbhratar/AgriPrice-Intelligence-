import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  serverTimestamp,
  setDoc,
  setLogLevel,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { FarmingCategory } from '../data/agriData';

setLogLevel('silent');

const app = initializeApp(firebaseConfig);
let db: Firestore;
try {
  db = initializeFirestore(
    app,
    { experimentalAutoDetectLongPolling: true },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export { db };
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionChecked = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionChecked) return;
  connectionChecked = true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore backend unreachable; operating in local/server mode.');
    }
  }
}

export interface SavedLocationState {
  region: string;
  district: string;
  place: string;
}

export interface FirebaseFarmerRecord {
  uid: string;
  fullName: string;
  contact: string;
  farmingCategory: FarmingCategory;
}

export async function signInWithGoogleFarmer(): Promise<{
  user: User;
  profile: FirebaseFarmerRecord;
  savedLocation: SavedLocationState | null;
}> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  const user = cred.user;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  let profile: FirebaseFarmerRecord;

  try {
    const existingSnap = await getDoc(userRef);
    if (existingSnap.exists()) {
      const data = existingSnap.data();
      profile = {
        uid: user.uid,
        fullName: String(data.fullName || user.displayName || 'Farmer'),
        contact: String(data.contact || user.email || ''),
        farmingCategory: (data.farmingCategory as FarmingCategory) || 'Mixed',
      };
    } else {
      profile = {
        uid: user.uid,
        fullName: (user.displayName || 'Farmer').slice(0, 120),
        contact: (user.email || user.uid).slice(0, 160),
        farmingCategory: 'Mixed',
      };
      await setDoc(userRef, {
        ...profile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  let savedLocation: SavedLocationState | null = null;
  const locPath = `users/${user.uid}/locationSetup/current`;
  try {
    const locSnap = await getDoc(doc(db, 'users', user.uid, 'locationSetup', 'current'));
    if (locSnap.exists()) {
      const locData = locSnap.data();
      if (locData.region && locData.district && locData.place) {
        savedLocation = {
          region: String(locData.region),
          district: String(locData.district),
          place: String(locData.place),
        };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, locPath);
  }

  return { user, profile, savedLocation };
}

export async function loadFirebaseFarmerSession(uid: string): Promise<{
  profile: FirebaseFarmerRecord | null;
  savedLocation: SavedLocationState | null;
}> {
  const userPath = `users/${uid}`;
  let profile: FirebaseFarmerRecord | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const d = snap.data();
      profile = {
        uid,
        fullName: String(d.fullName || 'Farmer'),
        contact: String(d.contact || ''),
        farmingCategory: (d.farmingCategory as FarmingCategory) || 'Mixed',
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let savedLocation: SavedLocationState | null = null;
  const locPath = `users/${uid}/locationSetup/current`;
  try {
    const locSnap = await getDoc(doc(db, 'users', uid, 'locationSetup', 'current'));
    if (locSnap.exists()) {
      const ld = locSnap.data();
      if (ld.region && ld.district && ld.place) {
        savedLocation = {
          region: String(ld.region),
          district: String(ld.district),
          place: String(ld.place),
        };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, locPath);
  }

  return { profile, savedLocation };
}

export async function saveFirebaseFarmerLocation(
  uid: string,
  location: SavedLocationState
): Promise<void> {
  const locPath = `users/${uid}/locationSetup/current`;
  const locRef = doc(db, 'users', uid, 'locationSetup', 'current');
  try {
    const existingSnap = await getDoc(locRef);
    if (existingSnap.exists()) {
      await setDoc(
        locRef,
        {
          userId: uid,
          region: location.region.slice(0, 80),
          district: location.district.slice(0, 80),
          place: location.place.slice(0, 120),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(locRef, {
        userId: uid,
        region: location.region.slice(0, 80),
        district: location.district.slice(0, 80),
        place: location.place.slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, locPath);
  }
}

export async function signOutFirebaseFarmer(): Promise<void> {
  if (auth.currentUser) {
    await signOut(auth);
  }
}
