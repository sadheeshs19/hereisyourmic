import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** A sharing copy (no location data, 1280 px) and a small one the widget can hold. */
export async function shrinkPhoto(a: { uri: string; width: number; height: number }) {
  const side = Math.min(a.width, a.height);
  const crop = { originX: Math.round((a.width - side) / 2), originY: Math.round((a.height - side) / 2), width: side, height: side };
  const save = async (px: number, compress: number, base64: boolean) =>
    (await ImageManipulator.manipulate(a.uri).crop(crop).resize({ width: Math.min(px, side) }).renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress, base64 });
  const big = await save(1280, 0.8, false);
  const small = await save(320, 0.6, true);
  return { uri: big.uri, thumb: small.base64! };
}
