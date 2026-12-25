import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** A sharing copy (no location data, up to 1080 px) and a small one the widget can hold. */
export async function shrinkPhoto(a: { uri: string; width: number; height: number }) {
  const side = Math.min(a.width, a.height);
  const crop = { originX: Math.round((a.width - side) / 2), originY: Math.round((a.height - side) / 2), width: side, height: side };
  const save = async (px: number, compress: number) =>
    (await ImageManipulator.manipulate(a.uri).crop(crop).resize({ width: Math.min(px, side) }).renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
  // The live app keeps a photo inside one database document, so it is kept small: the free plan holds 1 GiB for everyone together.
  let jpeg = '';
  for (const [px, compress] of [[1080, 0.65], [1080, 0.5], [900, 0.45], [720, 0.4]]) {
    jpeg = (await save(px, compress)).base64!;
    if (jpeg.length < 400_000) break;
  }
  return { jpeg, thumb: (await save(320, 0.6)).base64! };
}
