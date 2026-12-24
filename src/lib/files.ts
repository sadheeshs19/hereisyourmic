import * as FS from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Platform } from 'react-native';

const web = Platform.OS === 'web';
const DIR = (FS.documentDirectory ?? '') + 'designs/';

// iOS moves the app's folder on every update, so only the file name is stored
// and the full address is worked out each time.
export const fileUri = (name: string) => (web || name.startsWith('data:') ? name : DIR + name);

async function ensureDir() {
  const info = await FS.getInfoAsync(DIR);
  if (!info.exists) await FS.makeDirectoryAsync(DIR, { intermediates: true });
}

// Re-saves the photo at a sensible size. This also drops its location and camera details.
async function shrink(uri: string, longEdge: number, base64: boolean) {
  const first = await ImageManipulator.manipulate(uri).renderAsync();
  const ctx = ImageManipulator.manipulate(first);
  if (Math.max(first.width, first.height) > longEdge) ctx.resize(first.width >= first.height ? { width: longEdge } : { height: longEdge });
  const img = await ctx.renderAsync();
  return img.saveAsync({ base64, compress: 0.85, format: SaveFormat.JPEG });
}

export async function photoForUpload(uri: string): Promise<string> {
  const out = await shrink(uri, 1536, true);
  if (!out.base64) throw new Error('no image data');
  return out.base64;
}

export async function keepPhoto(uri: string, name: string): Promise<{ file: string; ratio: number }> {
  const out = await shrink(uri, 1536, web);
  const ratio = out.width / out.height;
  if (web) return { file: `data:image/jpeg;base64,${out.base64}`, ratio };
  await ensureDir();
  await FS.moveAsync({ from: out.uri, to: DIR + name });
  return { file: name, ratio };
}

export async function keepRender(base64: string, name: string): Promise<string> {
  if (web) return `data:image/jpeg;base64,${base64}`;
  await ensureDir();
  await FS.writeAsStringAsync(DIR + name, base64, { encoding: FS.EncodingType.Base64 });
  return name;
}

export async function removeFile(name?: string) {
  if (!name || web) return;
  await FS.deleteAsync(DIR + name, { idempotent: true }).catch(() => {});
}
