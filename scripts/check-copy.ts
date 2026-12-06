import fs from 'node:fs';
import path from 'node:path';
import { siteConfig } from '../src/content/site.config';

const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'src');

const BANNED_PATTERNS: RegExp[] = [
  /\bno nonsense\b/i,
  /\bcutting[ -]edge\b/i,
  /\bnext level\b/i,
  /\bkick-ass\b/i,
  /\bpassionate about\b/i,
  /\benthusiast\b/i,
  /\baspiring\b/i,
  /\brockstar\b/i,
  /\bninja\b/i,
  /\bguru\b/i,
  /\bsynergy\b/i,
  /\bworld-class\b/i,
  /\bstate-of-the-art\b/i,
  /\brevolutionize\b/i,
  /\bdisrupt\b/i,
  /\bunleash\b/i,
  /\bleverag(?:e|ing)\b/i,
  /\bseamless(?:ly)?\b/i,
  /\btake your business to the next level\b/i,
  /\bI love turning coffee into code\b/i,
];

function stripComment(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
    return '';
  }
  let quote: string | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    const next = line[i + 1];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if ((ch === '/' && next === '/') || (ch === '/' && next === '*')) {
      return line.slice(0, i);
    }
  }
  return line;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(full));
    } else if (/\.(ts|tsx|mdx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const errors: string[] = [];

for (const filePath of walk(srcDir)) {
  const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const code = stripComment(line);
    if (!code) return;

    for (const pattern of BANNED_PATTERNS) {
      if (pattern.test(code)) {
        errors.push(`${rel}:${idx + 1}: banned copy pattern ${pattern.source}`);
      }
    }

    if (
      rel !== 'src/content/site.config.ts' &&
      (code.includes(siteConfig.role) || code.includes(siteConfig.roleShort))
    ) {
      errors.push(`${rel}:${idx + 1}: hard-coded role string outside site.config.ts`);
    }
  });
}

if (errors.length > 0) {
  console.error(`check:copy FAILED (${errors.length} error(s)):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('check:copy PASSED');
