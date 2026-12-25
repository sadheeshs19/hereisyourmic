import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { initializeApp } from 'firebase/app';
// @ts-expect-error getReactNativePersistence is in the iPhone build of firebase/auth but missing from its types
import { browserLocalPersistence, connectAuthEmulator, deleteUser, getReactNativePersistence, initializeAuth, signInAnonymously, signOut as leave, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore';
import { AppState, Platform } from 'react-native';
import { Cloud, type Push } from './cloud.ts';

// Both values are public by design (firebase/firestore.rules protects the data) but still come from
// the EAS environment, never from this repository.
const PROJECT = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '';
export const API_KEY = process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '';
export const LIVE = Boolean(PROJECT && API_KEY);
/** Where the widget looks. It asks for one document by a long secret address. */
export const API_URL = LIVE ? `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents` : '';
/** Only for tests on a computer. scripts/check-build-env.mjs refuses a store build that has it. */
const LOCAL = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR ?? '';

// The sign-in is kept in the iPhone's keychain, so deleting and reinstalling TwoPad on the same phone keeps the pad.
const opts = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };
const safe = (k: string) => k.replace(/[^A-Za-z0-9._-]/g, '_');
const keychain = {
  getItem: (k: string) => SecureStore.getItemAsync(safe(k), opts),
  setItem: (k: string, v: string) => SecureStore.setItemAsync(safe(k), v, opts),
  removeItem: (k: string) => SecureStore.deleteItemAsync(safe(k), opts),
};
let made: { auth: Auth; cloud: Cloud } | null = null;
function fb() {
  if (!LIVE) throw new Error('not_connected');
  if (!made) {
    const app = initializeApp({ projectId: PROJECT, apiKey: API_KEY });
    const auth = initializeAuth(app, { persistence: Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(keychain) });
    const db = initializeFirestore(app, {});
    if (LOCAL) { connectAuthEmulator(auth, `http://${LOCAL}:9199`, { disableWarnings: true }); connectFirestoreEmulator(db, LOCAL, 8180); }
    made = { auth, cloud: new Cloud({ db, uid: () => auth.currentUser?.uid ?? null, uuid: () => Crypto.randomUUID(), send }) };
  }
  return made;
}
/** Alerts go straight to Expo's free push service, which passes them to Apple. A lost alert never blocks a note. */
const EXPO = LOCAL ? `http://${LOCAL}:8126/push` : 'https://exp.host/--/api/v2/push/send';
function send(p: Push) {
  fetch(EXPO, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(p) }).catch(() => {});
}

export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { auth, cloud } = fb();
  await auth.authStateReady();
  return (await cloud.call(fn, args)) as T;
}

/** Signs in without an email or password, then saves the name the partner will see. */
export async function signIn(name: string) {
  const { auth } = fb();
  await auth.authStateReady();
  if (auth.currentUser) try {
    await auth.currentUser.getIdToken(true);
  } catch (e) {
    // The keychain can hold a sign-in for an account that has since been deleted.
    if (!/user-not-found|user-token-expired|user-disabled|invalid-user-token/.test((e as { code?: string }).code ?? '')) throw e;
    await leave(auth);
  }
  if (!auth.currentUser) await signInAnonymously(auth);
  await rpc('set_profile', { p_name: name });
}
/** After the data is gone, the account number goes too. */
export async function forget() {
  const { auth } = fb();
  // Google can refuse this for an old sign-in. Then only an unused random number stays behind, with nothing attached.
  if (auth.currentUser) await deleteUser(auth.currentUser).catch(() => {});
  await leave(auth).catch(() => {});
}

/** Calls back whenever anything on the pad changes, while the app is open. */
export function watch(pad: string, onChange: () => void) {
  let on = true; let stop = () => {}; let again: ReturnType<typeof setTimeout> | undefined; let left = 0;
  const { auth, cloud } = fb();
  const listen = () => {
    if (!on) return;
    stop();
    stop = cloud.watch(pad, onChange, () => { again = setTimeout(listen, 30000); });
  };
  void auth.authStateReady().then(listen);
  const back = AppState.addEventListener('change', (s) => {
    if (s !== 'active') { left ||= Date.now(); return; }
    if (left && Date.now() - left > 30000) cloud.wake(pad).then(onChange).catch(() => {});
    left = 0;
  });
  return () => { on = false; stop(); clearTimeout(again); back.remove(); };
}
export const photo = (path: string) => fb().cloud.photo(path);
export const remember = (s: Parameters<Cloud['remember']>[0]) => { if (LIVE) fb().cloud.remember(s); };
