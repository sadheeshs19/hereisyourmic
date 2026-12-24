import { Platform } from 'react-native';
import * as FS from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';

const DIR = (FS.documentDirectory ?? '') + 'meals/';

async function ensureDir() {
  if (Platform.OS === 'web') return;
  const info = await FS.getInfoAsync(DIR);
  if (!info.exists) await FS.makeDirectoryAsync(DIR, { intermediates: true });
}

// Keep a small copy of the meal photo with the app, so the diary still shows it later.
export async function keepPhoto(uri: string, name: string): Promise<string> {
  if (Platform.OS === 'web') return uri;
  await ensureDir();
  const ctx = ImageManipulator.ImageManipulator.manipulate(uri);
  ctx.resize({ width: 720 });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ compress: 0.75, format: ImageManipulator.SaveFormat.JPEG });
  const to = DIR + name;
  await FS.moveAsync({ from: out.uri, to });
  return to;
}

// iOS gives the app a new folder on each update, so point saved photos at today's folder.
export const currentPhoto = (uri?: string | null) => {
  const at = uri?.lastIndexOf('/meals/') ?? -1;
  return uri && at >= 0 && Platform.OS !== 'web' ? DIR + uri.slice(at + 7) : (uri ?? null);
};

export async function removeFile(uri?: string | null) {
  if (!uri || Platform.OS === 'web' || !uri.startsWith(DIR)) return;
  await FS.deleteAsync(uri, { idempotent: true }).catch(() => {});
}
