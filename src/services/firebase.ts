import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserPreferences } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

// Validate connection to Firestore on boot
export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testFirestoreConnection();

// Auth actions
export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const safeName = displayName.trim().slice(0, 64) || 'CEASER Explorer';
  if (credential.user) {
    await updateProfile(credential.user, { displayName: safeName });
    try {
      await sendEmailVerification(credential.user);
    } catch {
      // Verification email delivery may fail in restricted previews
    }
  }
  return credential;
}

export async function signOutUser() {
  return signOut(auth);
}

export { onAuthStateChanged };
export type { User };

// Preferences persistence under /users/{userId}/preferences/settings
const VALID_APPEARANCES = ['Classic Lavender', 'Cosmic Violet', 'Prism Aura'] as const;
const VALID_HATS = ['Classic Halo', 'Cyber Star', 'Neon Wings', 'None'] as const;
const VALID_GLASSES = ['Black Vision Pro', 'Neon Violet Visor', 'Titanium Minimal'] as const;
const VALID_TINTS = ['Clear', '20% Violet', '50% Sunglass', '80% Polarized'] as const;
const VALID_AUDIO = ['Spatial 3D', 'Active Noise Cancellation', 'Transparency'] as const;

const VALID_CHARACTERS = [
  'nix',
  'ceaser',
  'mushi',
  'acoro',
  'petali',
  'dropi',
  'berri',
  'puffi',
  'bubble',
  'nova',
  'pixel',
  'cloud',
] as const;
const VALID_HAT_ITEMS = [
  'none',
  'beret',
  'beanie',
  'bucket',
  'wizard',
  'flower_crown',
  'party',
  'cowboy',
  'baseball',
] as const;
const VALID_GLASSES_ITEMS = [
  'none',
  'smart_black',
  'round',
  'futuristic',
  'purple_tinted',
] as const;
const VALID_ACCESSORIES = ['none', 'bow', 'headphones', 'flowers', 'halo'] as const;
const VALID_COLORS = ['lavender', 'violet', 'pink', 'baby_blue', 'mint', 'soft_peach'] as const;

function sanitizePreferences(uid: string, prefs: Partial<UserPreferences>): Omit<UserPreferences, 'uid'> & { uid: string } {
  const safeAppearance = VALID_APPEARANCES.includes(prefs.avatarAppearance as any)
    ? prefs.avatarAppearance!
    : 'Classic Lavender';
  const safeHat = VALID_HATS.includes(prefs.avatarHat as any)
    ? prefs.avatarHat!
    : 'Classic Halo';
  const safeGlasses = VALID_GLASSES.includes(prefs.avatarGlasses as any)
    ? prefs.avatarGlasses!
    : 'Black Vision Pro';
  const safeTint = VALID_TINTS.includes(prefs.tintLevel as any)
    ? prefs.tintLevel!
    : '20% Violet';
  const safeAudio = VALID_AUDIO.includes(prefs.audioMode as any)
    ? prefs.audioMode!
    : 'Spatial 3D';

  const safeCharacter = VALID_CHARACTERS.includes(prefs.avatarCharacter as any)
    ? prefs.avatarCharacter!
    : 'nix';
  const safeHatItem = VALID_HAT_ITEMS.includes(prefs.avatarHatItem as any)
    ? prefs.avatarHatItem!
    : 'none';
  const safeGlassesItem = VALID_GLASSES_ITEMS.includes(prefs.avatarGlassesItem as any)
    ? prefs.avatarGlassesItem!
    : 'smart_black';
  const rawAccessory = prefs.avatarAccessory as string | undefined;
  const mappedAccessory = rawAccessory === 'stars' ? 'headphones' : rawAccessory;
  const safeAccessory = VALID_ACCESSORIES.includes(mappedAccessory as any)
    ? (mappedAccessory as any)
    : 'none';
  const safeColor = VALID_COLORS.includes(prefs.avatarColor as any)
    ? prefs.avatarColor!
    : 'lavender';

  return {
    uid: uid.slice(0, 128),
    displayName: (prefs.displayName || 'CEASER Explorer').trim().slice(0, 64) || 'CEASER Explorer',
    companionName: (prefs.companionName || 'CEASER').trim().slice(0, 32) || 'CEASER',
    avatarAppearance: safeAppearance,
    avatarHat: safeHat,
    avatarGlasses: safeGlasses,
    avatarCharacter: safeCharacter,
    avatarHatItem: safeHatItem,
    avatarGlassesItem: safeGlassesItem,
    avatarAccessory: safeAccessory,
    avatarColor: safeColor,
    theme: prefs.theme === 'light' ? 'light' : 'dark',
    tintLevel: safeTint,
    audioMode: safeAudio,
    hudBrightness: Math.min(100, Math.max(10, Number(prefs.hudBrightness ?? 85))),
    wakeWordEnabled: Boolean(prefs.wakeWordEnabled ?? true),
    onboardingCompleted: Boolean(prefs.onboardingCompleted ?? false),
  };
}

export async function loadUserPreferences(uid: string): Promise<UserPreferences | null> {
  const path = `users/${uid}/preferences/settings`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'preferences', 'settings'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return sanitizePreferences(uid, data as Partial<UserPreferences>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserPreferences(
  uid: string,
  prefs: Partial<UserPreferences>
): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) {
    // Rules mandate verified email for Firestore writes; skip cloud write if unverified
    return;
  }

  const path = `users/${uid}/preferences/settings`;
  const clean = sanitizePreferences(uid, prefs);
  const ref = doc(db, 'users', uid, 'preferences', 'settings');

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { uid: _uid, ...updatable } = clean;
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
