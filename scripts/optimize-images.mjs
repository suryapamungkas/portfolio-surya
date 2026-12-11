import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const outPublicBase = path.join(rootDir, 'public', 'media', 'projects');
const outPortraitFile = path.join(rootDir, 'public', 'media', 'portrait', 'surya-img.webp');
const generatedJsonPath = path.join(rootDir, 'src', 'content', 'media.generated.json');
const ogThumbsJsonPath = path.join(rootDir, 'src', 'content', 'og-thumbs.generated.json');

const PROJECT_SLUGS = [
  'baru-lagi',
  'lexindonesia-legal-platform',
  'traveloop',
  'trust-chain',
  'nusa-decarb',
  'adidas-pure-concept',
  'smart-vegetable-detector',
];

async function encodeWithinBudget(resizedBuffer, maxBytes = 115 * 1024) {
  let quality = 82;
  while (quality >= 48) {
    const webpBuf = await sharp(resizedBuffer).webp({ quality, effort: 5 }).toBuffer();
    if (webpBuf.length <= maxBytes || quality === 48) {
      return { webpBuf, quality };
    }
    quality -= 6;
  }
  const fallback = await sharp(resizedBuffer).webp({ quality: 50 }).toBuffer();
  return { webpBuf: fallback, quality: 50 };
}

async function main() {
  const metadataMap = {};
  const ogThumbsMap = {};

  for (const slug of PROJECT_SLUGS) {
    const outDir = path.join(outPublicBase, slug);
    const outFile = path.join(outDir, 'cover.webp');
    if (!fs.existsSync(outFile)) {
      throw new Error(`Missing project cover for ${slug}: ${outFile}`);
    }

    const resizedRaw = await sharp(outFile)
      .resize(1600, 1000, { fit: 'cover', position: 'top' })
      .png()
      .toBuffer();

    const { webpBuf, quality } = await encodeWithinBudget(resizedRaw);
    fs.writeFileSync(outFile, webpBuf);

    const blurBuf = await sharp(resizedRaw)
      .resize(20, 13, { fit: 'cover' })
      .webp({ quality: 45 })
      .toBuffer();

    const ogThumbBuf = await sharp(resizedRaw)
      .resize(320, 200, { fit: 'cover' })
      .jpeg({ quality: 78 })
      .toBuffer();

    metadataMap[slug] = {
      width: 1600,
      height: 1000,
      bytes: webpBuf.length,
      blurDataURL: `data:image/webp;base64,${blurBuf.toString('base64')}`,
    };
    ogThumbsMap[slug] = `data:image/jpeg;base64,${ogThumbBuf.toString('base64')}`;

    console.log(
      `Optimized ${slug}: ${(webpBuf.length / 1024).toFixed(1)} KB (q=${quality}) -> public/media/projects/${slug}/cover.webp`,
    );
  }

  if (fs.existsSync(outPortraitFile)) {
    const portraitResized = await sharp(outPortraitFile)
      .rotate()
      .resize(830, 1000, { fit: 'cover', position: 'centre' })
      .png()
      .toBuffer();
    const { webpBuf, quality } = await encodeWithinBudget(portraitResized, 85 * 1024);
    fs.writeFileSync(outPortraitFile, webpBuf);

    const portraitBlur = await sharp(portraitResized)
      .resize(17, 20, { fit: 'cover' })
      .webp({ quality: 45 })
      .toBuffer();

    metadataMap.portrait = {
      width: 830,
      height: 1000,
      bytes: webpBuf.length,
      blurDataURL: `data:image/webp;base64,${portraitBlur.toString('base64')}`,
    };
    console.log(
      `Optimized portrait: ${(webpBuf.length / 1024).toFixed(1)} KB (q=${quality}) -> public/media/portrait/surya-img.webp`,
    );
  }

  fs.writeFileSync(generatedJsonPath, `${JSON.stringify(metadataMap, null, 2)}\n`, 'utf8');
  fs.writeFileSync(ogThumbsJsonPath, `${JSON.stringify(ogThumbsMap, null, 2)}\n`, 'utf8');
  console.log(
    `Wrote ${Object.keys(metadataMap).length} entries to media.generated.json & ${Object.keys(ogThumbsMap).length} OG thumbnails`,
  );
}

main().catch((err) => {
  console.error('optimize-images failed:', err);
  process.exit(1);
});
