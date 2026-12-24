// Image size, read from the JPEG header, so the output keeps the photo's shape
// and we know what a render costs before we pay for it.
export function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const m = buf[i + 1];
    if (m === 0xff) {
      i++;
      continue;
    }
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd9)) {
      i += 2;
      continue;
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

// Scale to a target pixel count, in multiples of 16.
export function outputSize({ width, height }, megapixels) {
  const k = Math.sqrt((megapixels * 1024 * 1024) / (width * height));
  const r = n => Math.max(256, Math.floor((n * k) / 16) * 16);
  return { width: r(width), height: r(height) };
}
