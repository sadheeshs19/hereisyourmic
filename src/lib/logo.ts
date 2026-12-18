import * as ImagePicker from 'expo-image-picker';

export async function pickLogo(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.6,
    base64: true,
  });
  if (res.canceled || !res.assets?.[0]?.base64) return null;
  const a = res.assets[0];
  const mime = a.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
  return `data:${mime};base64,${a.base64}`;
}
