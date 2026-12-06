import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const rootDir = process.cwd();
const nextDir = path.join(rootDir, '.next');

function gzipBytes(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function findHtmlFile(route) {
  if (route === '/') {
    return path.join(nextDir, 'server', 'app', 'index.html');
  }
  const segments = route.replace(/^\/+/, '').split('/');
  return path.join(nextDir, 'server', 'app', ...segments) + '.html';
}

const ROUTES = ['/', '/work', '/work/document-intelligence-pipeline', '/about', '/lab', '/contact'];

const errors = [];
const routeRows = [];

for (const route of ROUTES) {
  const htmlPath = findHtmlFile(route);
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing built HTML for ${route} at ${htmlPath}`);
    continue;
  }

  const htmlBuf = fs.readFileSync(htmlPath);
  const htmlText = htmlBuf.toString('utf8');
  const htmlGz = gzipBytes(htmlBuf);

  const scriptSrcs = new Set();
  const cssSrcs = new Set();

  // Exclude legacy `noModule` polyfill script which modern ES-module browsers never download
  for (const m of htmlText.matchAll(
    /<script(?![^>]*\bnoModule\b)[^>]*\bsrc="(\/_next\/static\/chunks\/[^"]+\.js)"/gi,
  )) {
    scriptSrcs.add(m[1]);
  }
  for (const m of htmlText.matchAll(/href="(\/_next\/static\/[^"]+\.css)"/g)) {
    cssSrcs.add(m[1]);
  }

  let jsGzTotal = 0;
  for (const src of scriptSrcs) {
    const disk = path.join(nextDir, src.replace(/^\/_next\//, ''));
    if (fs.existsSync(disk)) {
      jsGzTotal += gzipBytes(fs.readFileSync(disk));
    }
  }

  let cssGzTotal = 0;
  for (const href of cssSrcs) {
    const disk = path.join(nextDir, href.replace(/^\/_next\//, ''));
    if (fs.existsSync(disk)) {
      cssGzTotal += gzipBytes(fs.readFileSync(disk));
    }
  }

  const htmlCssGz = htmlGz + cssGzTotal;
  if (jsGzTotal > 170 * 1024) {
    errors.push(`${route}: initial JS ${fmtKb(jsGzTotal)} exceeds 170 KB gzipped budget`);
  }
  if (htmlCssGz > 60 * 1024) {
    errors.push(`${route}: initial HTML+CSS ${fmtKb(htmlCssGz)} exceeds 60 KB gzipped budget`);
  }

  routeRows.push({
    route,
    htmlGz: fmtKb(htmlGz),
    cssGz: fmtKb(cssGzTotal),
    htmlCssGz: fmtKb(htmlCssGz),
    initialJsGz: fmtKb(jsGzTotal),
    scriptCount: scriptSrcs.size,
  });
}

// Inspect lazy chunks by scanning chunk contents for signature strings
const chunksDir = path.join(nextDir, 'static', 'chunks');
const chunkFiles = fs.existsSync(chunksDir)
  ? fs.readdirSync(chunksDir).filter((f) => f.endsWith('.js'))
  : [];

const lazySignatures = [
  { name: 'SignalField (WebGL2)', marker: 'uPointerStrength', budgetKb: 40 },
  { name: 'CommandPalette', marker: 'cmdk-listbox', budgetKb: 25 },
  {
    name: 'DecisionBoundary (Lab L1)',
    marker: 'Decision boundary coordinate canvas',
    budgetKb: 60,
  },
  { name: 'SignalTuner (Lab L2)', marker: 'tuner-slider-', budgetKb: 60 },
];

const lazyRows = [];
for (const sig of lazySignatures) {
  const matched = [];
  for (const file of chunkFiles) {
    const full = path.join(chunksDir, file);
    const content = fs.readFileSync(full);
    if (content.includes(sig.marker)) {
      const gz = gzipBytes(content);
      matched.push({ file, gz });
    }
  }
  const smallest = matched.sort((a, b) => a.gz - b.gz)[0];
  if (!smallest) {
    lazyRows.push({
      name: sig.name,
      chunk: 'not found',
      gz: 'N/A',
      budget: `<= ${sig.budgetKb} KB`,
    });
    continue;
  }
  if (smallest.gz > sig.budgetKb * 1024) {
    errors.push(
      `${sig.name} (${smallest.file}): ${fmtKb(smallest.gz)} exceeds ${sig.budgetKb} KB budget`,
    );
  }
  lazyRows.push({
    name: sig.name,
    chunk: smallest.file,
    gz: fmtKb(smallest.gz),
    budget: `<= ${sig.budgetKb} KB`,
  });
}

console.log('=== Route Initial Payload Budgets (gzipped) ===');
console.table(routeRows);
console.log('=== Lazy Chunk Budgets (gzipped) ===');
console.table(lazyRows);

if (errors.length > 0) {
  console.error('Bundle budget check FAILED:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('check:bundles PASSED');
