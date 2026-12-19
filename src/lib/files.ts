import { Platform } from 'react-native';
import * as FS from 'expo-file-system/legacy';

const DIR = (FS.documentDirectory ?? '') + 'looks/';

async function ensureDir() {
  if (Platform.OS === 'web') return;
  const info = await FS.getInfoAsync(DIR);
  if (!info.exists) await FS.makeDirectoryAsync(DIR, { intermediates: true });
}

// Keep a copy of the photo with the app, so it survives the picker's cache being cleared.
export async function keepPhoto(uri: string, name: string): Promise<string> {
  if (Platform.OS === 'web') return uri;
  await ensureDir();
  const to = DIR + name;
  await FS.copyAsync({ from: uri, to });
  return to;
}

export async function keepRemote(url: string, name: string): Promise<string> {
  if (Platform.OS === 'web') return url;
  await ensureDir();
  const to = DIR + name;
  const r = await FS.downloadAsync(url, to);
  return r.uri;
}

export async function removeFile(uri?: string | null) {
  if (!uri || Platform.OS === 'web' || !uri.startsWith(DIR)) return;
  await FS.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
