import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const artifactDir =
  'C:\\Users\\surya\\.gemini\\antigravity\\brain\\d87ebd37-d912-4884-93e4-88386477e7c9';
const legacyPublicDir = path.join(rootDir, 'surya-portfolio', 'public');
const outPublicBase = path.join(rootDir, 'public', 'media', 'projects');
const outPortraitFile = path.join(rootDir, 'public', 'media', 'portrait', 'surya-img.webp');
const generatedJsonPath = path.join(rootDir, 'src', 'content', 'media.generated.json');
const ogThumbsJsonPath = path.join(rootDir, 'src', 'content', 'og-thumbs.generated.json');

/**
 * Source manifest for all 17 project covers:
 * - 'legacy:<file>' optimizes real UI screenshots from surya-portfolio/public
 * - 'artifact:<file>' uses Quiet Signal studio artwork
 * - null generates the deterministic Quiet Signal SVG pipeline
 */
const COVER_SOURCES = {
  'baru-lagi': 'legacy:baru-lagi.png',
  'lexindonesia-legal-platform': 'legacy:lexindonesia-legal-platform.png',
  traveloop: 'legacy:traveloop.png',
  'nusa-decarb': 'legacy:nusa-decarb.png',
  'adidas-pure-concept': 'legacy:adidas-pure-concept.png',
  'trust-chain': 'legacy:trustchain.png',
  'smart-vegetable-detector': 'legacy:smart-vegetable-detector.png',
  'document-intelligence-pipeline': 'artifact:document_intelligence_pipeline_1796544761596.jpg',
  'penagihan-piutang': 'artifact:penagihan_piutang_1796544771625.jpg',
  'llm-evaluation-dashboard': 'artifact:llm_evaluation_dashboard_1796545000682.jpg',
  'end-to-end-mlops-wine-quality': null,
  'food-lens': 'artifact:food_lens_1796544817537.jpg',
  'relief-ledger': 'artifact:relief_ledger_1796544911987.jpg',
  'vehicle-reservation-system': 'artifact:vehicle_reservation_system_1796544846444.jpg',
  gocheck: 'artifact:gocheck_1796544857040.jpg',
  cosai: 'artifact:cosai_1796544876212.jpg',
  'edu-snakes-ladders': 'artifact:edu_snakes_ladders_1796544887495.jpg',
};

function buildMlopsPipelineSvg() {
  const dots = [];
  for (let y = 140; y <= 860; y += 30) {
    for (let x = 160; x <= 1440; x += 30) {
      dots.push(`<circle cx="${x}" cy="${y}" r="1.15" fill="#ece9e2" fill-opacity="0.17" />`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <filter id="signalGlow" x="-20%" y="-40%" width="140%" height="180%">
      <feGaussianBlur stdDeviation="6" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  <rect width="1600" height="1000" fill="#030303" />
  <g>${dots.join('')}</g>
  <rect x="200" y="230" width="1200" height="540" fill="none" stroke="#ece9e2" stroke-opacity="0.09" stroke-width="1" />
  <circle cx="350" cy="500" r="88" fill="#0b0b0c" fill-opacity="0.65" stroke="#ece9e2" stroke-opacity="0.78" stroke-width="1.5" />
  <circle cx="350" cy="500" r="56" fill="none" stroke="#ece9e2" stroke-opacity="0.28" stroke-width="1" />
  <polygon points="650,398 752,500 650,602 548,500" fill="#0b0b0c" fill-opacity="0.65" stroke="#ece9e2" stroke-opacity="0.78" stroke-width="1.5" />
  <polygon points="650,434 716,500 650,566 584,500" fill="none" stroke="#ece9e2" stroke-opacity="0.28" stroke-width="1" />
  <polygon points="950,404 1034,452 1034,548 950,596 866,548 866,452" fill="#0b0b0c" fill-opacity="0.65" stroke="#ece9e2" stroke-opacity="0.78" stroke-width="1.5" />
  <polygon points="950,440 1002,470 1002,530 950,560 898,530 898,470" fill="none" stroke="#ece9e2" stroke-opacity="0.28" stroke-width="1" />
  <rect x="1172" y="422" width="156" height="156" fill="#0b0b0c" fill-opacity="0.65" stroke="#ece9e2" stroke-opacity="0.78" stroke-width="1.5" />
  <rect x="1204" y="454" width="92" height="92" fill="none" stroke="#ece9e2" stroke-opacity="0.28" stroke-width="1" />
  <g filter="url(#signalGlow)">
    <line x1="210" y1="500" x2="1390" y2="500" stroke="#c8ff4a" stroke-width="2.5" />
    <circle cx="350" cy="500" r="6" fill="#c8ff4a" />
    <circle cx="650" cy="500" r="6" fill="#c8ff4a" />
    <circle cx="950" cy="500" r="6" fill="#c8ff4a" />
    <circle cx="1250" cy="500" r="6" fill="#c8ff4a" />
  </g>
</svg>`;
}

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

  for (const [slug, spec] of Object.entries(COVER_SOURCES)) {
    const outDir = path.join(outPublicBase, slug);
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, 'cover.webp');

    let sourceInput;
    let position = 'centre';
    if (typeof spec === 'string' && spec.startsWith('legacy:')) {
      const candidate = path.join(legacyPublicDir, spec.slice('legacy:'.length));
      position = 'top';
      if (fs.existsSync(candidate)) {
        sourceInput = candidate;
      } else if (fs.existsSync(outFile)) {
        sourceInput = outFile;
      } else {
        throw new Error(`Missing legacy screenshot for ${slug}: ${candidate}`);
      }
    } else if (typeof spec === 'string' && spec.startsWith('artifact:')) {
      const candidate = path.join(artifactDir, spec.slice('artifact:'.length));
      if (fs.existsSync(candidate)) {
        sourceInput = candidate;
      } else if (fs.existsSync(outFile)) {
        sourceInput = outFile;
      } else {
        throw new Error(`Missing artifact image for ${slug}: ${candidate}`);
      }
    } else {
      sourceInput = Buffer.from(buildMlopsPipelineSvg(), 'utf8');
    }

    const resizedRaw = await sharp(sourceInput)
      .resize(1600, 1000, { fit: 'cover', position })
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

  // Optimize owner portrait photo (monochrome editorial suit portrait -> 830x1000 WebP <= 85 KB)
  const rootPortrait = path.join(rootDir, 'surya-img.jpg');
  const legacyPortrait = path.join(legacyPublicDir, 'formal-crop.jpg');
  const portraitSource = fs.existsSync(rootPortrait)
    ? rootPortrait
    : fs.existsSync(outPortraitFile)
      ? outPortraitFile
      : fs.existsSync(legacyPortrait)
        ? legacyPortrait
        : null;

  if (portraitSource) {
    fs.mkdirSync(path.dirname(outPortraitFile), { recursive: true });
    const portraitResized = await sharp(portraitSource)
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
