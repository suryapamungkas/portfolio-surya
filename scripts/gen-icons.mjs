import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const svgPath = path.join(root, 'src', 'app', 'icon.svg');
const svgBuffer = fs.readFileSync(svgPath);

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

async function main() {
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(root, 'src', 'app', 'apple-icon.png'));
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(root, 'public', 'icon-192.png'));
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(root, 'public', 'icon-512.png'));

  const png32 = await sharp(svgBuffer).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(root, 'src', 'app', 'favicon.ico'), wrapPngInIco(png32, 32));
  console.log('Generated apple-icon.png, icon-192.png, icon-512.png, and favicon.ico');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
