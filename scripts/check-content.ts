import fs from 'node:fs';
import path from 'node:path';
import {
  CertificationSchema,
  ExperienceItemSchema,
  LabItemSchema,
  ProjectSchema,
} from '../src/content/schemas';

const strictMode = process.argv.includes('--strict');
const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'src');
const builtHtmlDir = path.join(rootDir, '.next', 'server', 'app');

const FORBIDDEN_MARKERS = [/TODO\(owner\)/g, /\{\{OWNER_/g, /\blorem\s+ipsum\b/gi];
const LAYER_NAME_REGEX =
  /\b(Oval( \+ Oval)*|Combined Shape|Rectangle \d+|Group \d+|Layer \d+|Frame \d+|Vector \d+|Ellipse \d+)\b/;

function walk(dir: string, extPattern: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full, extPattern));
    } else if (extPattern.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Splits a source line into non-comment code and trailing/block comment text.
 * Handles // outside single/double/backtick quotes simply and safely.
 */
function splitLineComment(line: string): { code: string; comment: string } {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
    return { code: '', comment: line };
  }
  let quote: string | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    const next = line[i + 1];
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '/' && next === '/') {
      return { code: line.slice(0, i), comment: line.slice(i) };
    }
    if (ch === '/' && next === '*') {
      return { code: line.slice(0, i), comment: line.slice(i) };
    }
  }
  return { code: line, comment: '' };
}

const errors: string[] = [];
const warnings: string[] = [];

for (const filePath of walk(srcDir, /\.(ts|tsx|mdx|json)$/)) {
  const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
  const raw = fs.readFileSync(filePath, 'utf8');

  for (const pattern of FORBIDDEN_MARKERS) {
    if (pattern.test(raw)) {
      errors.push(`${rel}: forbidden placeholder pattern ${pattern.source}`);
    }
  }

  const lines = raw.split(/\r?\n/);
  lines.forEach((line, idx) => {
    const { code, comment } = splitLineComment(line);

    if (comment.includes('[DRAFT]')) {
      if (strictMode) {
        errors.push(`${rel}:${idx + 1}: [DRAFT] marker present in --strict release check`);
      } else {
        warnings.push(`${rel}:${idx + 1}: [DRAFT] awaiting owner confirmation`);
      }
    }

    if (code.includes('[DRAFT]')) {
      errors.push(`${rel}:${idx + 1}: [DRAFT] must not appear inside rendered values`);
    }

    if (LAYER_NAME_REGEX.test(code)) {
      errors.push(`${rel}:${idx + 1}: design-tool layer name pattern matched`);
    }
  });
}

// Scan built HTML output if already built
for (const htmlFile of walk(builtHtmlDir, /\.html$/)) {
  const rel = path.relative(rootDir, htmlFile).replace(/\\/g, '/');
  const html = fs.readFileSync(htmlFile, 'utf8');
  for (const pattern of FORBIDDEN_MARKERS) {
    if (pattern.test(html)) {
      errors.push(`${rel}: forbidden placeholder in built HTML`);
    }
  }
  if (html.includes('[DRAFT]')) {
    errors.push(`${rel}: [DRAFT] leaked into built HTML`);
  }
  if (LAYER_NAME_REGEX.test(html)) {
    errors.push(`${rel}: design-tool layer name leaked into built HTML`);
  }
}

async function validateCollections() {
  const certMod = await import('../src/content/certifications');
  for (const cert of certMod.certifications) {
    const parsed = CertificationSchema.safeParse(cert);
    if (!parsed.success) {
      errors.push(`certifications: ${parsed.error.message}`);
    }
  }

  const expMod = await import('../src/content/experience');
  for (const item of expMod.experienceItems) {
    const parsed = ExperienceItemSchema.safeParse(item);
    if (!parsed.success) {
      errors.push(`experience: ${parsed.error.message}`);
    }
  }

  const labMod = await import('../src/content/lab');
  for (const lab of labMod.labItems) {
    const parsed = LabItemSchema.safeParse(lab);
    if (!parsed.success) {
      errors.push(`lab: ${parsed.error.message}`);
    }
  }

  const projectsIndexPath = path.join(srcDir, 'content', 'projects', 'index.ts');
  if (fs.existsSync(projectsIndexPath)) {
    const projMod = await import('../src/content/projects');
    for (const proj of projMod.projects) {
      const parsed = ProjectSchema.safeParse(proj);
      if (!parsed.success) {
        errors.push(`project(${proj?.slug ?? 'unknown'}): ${parsed.error.message}`);
      }
    }
  }
}

validateCollections()
  .then(() => {
    if (warnings.length > 0) {
      console.warn(`check:content warnings (${warnings.length}):`);
      for (const w of warnings.slice(0, 12)) console.warn(`  - ${w}`);
      if (warnings.length > 12) console.warn(`  ... and ${warnings.length - 12} more`);
    }
    if (errors.length > 0) {
      console.error(`check:content FAILED (${errors.length} error(s)):`);
      for (const e of errors) console.error(`  - ${e}`);
      process.exit(1);
    }
    console.log('check:content PASSED');
  })
  .catch((err) => {
    console.error('check:content errored:', err);
    process.exit(1);
  });
