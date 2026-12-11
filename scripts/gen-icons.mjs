import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const portraitPath = path.join(root, 'public', 'media', 'portrait', 'surya-img.webp');

/**
 * Wraps a 32x32 PNG payload into a standard single-image ICO container.
 */
function wrapPngInIco(pngBuffer, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = icon
  header.writeUInt16LE(1, 4); // count = 1

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size === 256 ? 0 : size, 0); // width
  entry.writeUInt8(size === 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12); // offset

  return Buffer.concat([header, entry, pngBuffer]);
}

function buildCircleMaskSvg(size) {
  const r = size / 2;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${r}" cy="${r}" r="${r}" fill="#fff"/></svg>`,
  );
}

async function buildCircularIcon(squareBuffer, size) {
  return sharp(squareBuffer)
    .resize(size, size, { fit: 'cover' })
    .composite([{ input: buildCircleMaskSvg(size), blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function main() {
  const meta = await sharp(portraitPath).metadata();
  const w = meta.width ?? 830;
  const h = meta.height ?? 1000;

  // Tight face-and-shoulders square crop so the portrait reads crisply even at 16x16 / 32x32 favicon sizes.
  const cropSize = Math.round(Math.min(w, h) * 0.68);
  const left = Math.max(0, Math.min(w - cropSize, Math.round(w * 0.3)));
  const top = Math.max(0, Math.min(h - cropSize, Math.round(h * 0.16)));

  const squareCrop = await sharp(portraitPath)
    .extract({ left, top, width: cropSize, height: cropSize })
    .png()
    .toBuffer();

  // Browser tab / address bar icons (circular transparent PNG + ICO)
  const png64 = await buildCircularIcon(squareCrop, 64);
  fs.writeFileSync(path.join(root, 'src', 'app', 'icon.png'), png64);

  const png32 = await buildCircularIcon(squareCrop, 32);
  fs.writeFileSync(path.join(root, 'src', 'app', 'favicon.ico'), wrapPngInIco(png32, 32));

  // Apple touch icon (full-bleed square; iOS applies its own squircle mask)
  await sharp(squareCrop)
    .resize(180, 180)
    .png()
    .toFile(path.join(root, 'src', 'app', 'apple-icon.png'));

  // PWA / manifest icons
  await sharp(squareCrop)
    .resize(192, 192)
    .png()
    .toFile(path.join(root, 'public', 'icon-192.png'));

  await sharp(squareCrop)
    .resize(512, 512)
    .png()
    .toFile(path.join(root, 'public', 'icon-512.png'));

  console.log('Generated icon.png, favicon.ico, apple-icon.png, icon-192.png, and icon-512.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
