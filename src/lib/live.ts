import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';

// Both values are public by design (row-level security protects the data) but still come from
// the EAS environment, never from this repository.
export const API_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');
export const API_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';
export const LIVE = Boolean(API_URL && API_KEY);

// The sign-in is kept in the iPhone's keychain, so deleting and reinstalling TwoPad on the same phone keeps the pad.
const opts = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };
const keychain = {
  getItem: (k: string) => SecureStore.getItemAsync(k, opts),
  setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v, opts),
  removeItem: (k: string) => SecureStore.deleteItemAsync(k, opts),
};
let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  if (!LIVE) throw new Error('not_connected');
  if (!client) {
    client = createClient(API_URL, API_KEY, {
      auth: { storage: Platform.OS === 'web' ? AsyncStorage : keychain, storageKey: 'twopad.session', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
    AppState.addEventListener('change', (s) => { if (s === 'active') client?.auth.startAutoRefresh(); else client?.auth.stopAutoRefresh(); });
  }
  return client;
}

export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb().rpc(fn, args);
  if (error) throw new Error(error.message || 'network');
  return data as T;
}

/** Signs in without an email or password, then saves the name the partner will see. */
export async function signIn(name: string) {
  const { data } = await sb().auth.getSession();
  if (!data.session) {
    const { error } = await sb().auth.signInAnonymously();
    if (error) throw new Error(error.message);
  }
  try {
    await rpc('set_profile', { p_name: name });
  } catch (e) {
    // The keychain can hold a sign-in for an account that has since been deleted.
    if (!/foreign key|signed_out|JWT/i.test((e as Error).message)) throw e;
    await sb().auth.signOut({ scope: 'local' });
    const { error } = await sb().auth.signInAnonymously();
    if (error) throw new Error(error.message);
    await rpc('set_profile', { p_name: name });
  }
}
export const signOut = () => sb().auth.signOut({ scope: 'local' });

/** Calls back whenever anything on the pad changes, while the app is open. */
export function watch(pad: string, onChange: () => void) {
  const ch = sb().channel(`pad-${pad}`).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pads', filter: `id=eq.${pad}` }, onChange).subscribe();
  return () => { void sb().removeChannel(ch); };
}

const bucket = () => sb().storage.from('pad-photos');
export async function putPhoto(path: string, uri: string) {
  const bytes = await (await fetch(uri)).arrayBuffer();
  const { error } = await bucket().upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new Error(error.message);
}
export async function photoUrl(path: string) {
  const { data } = await bucket().createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
export async function removePhoto(path: string) {
  const { error } = await bucket().remove([path]);
  if (error) throw new Error(error.message);
}
/** Photos are files, so they are removed before the pad itself. Stops with an error if any stay behind. */
export async function removeAllPhotos(pad: string) {
  for (;;) {
    const { data, error } = await bucket().list(pad, { limit: 100 });
    if (error) throw new Error(error.message);
    if (!data?.length) return;
    const gone = await bucket().remove(data.map((f) => `${pad}/${f.name}`));
    if (gone.error || !gone.data?.length) throw new Error(gone.error?.message ?? 'network');
  }
}
