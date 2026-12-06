import fs from 'node:fs';
import path from 'node:path';
import { siteConfig } from '../src/content/site.config';

async function main() {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const warnings: string[] = [];

  if (siteConfig.availability?.updated) {
    const match = /^(\d{4})-(\d{2})$/.exec(siteConfig.availability.updated);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const monthsDiff = (currentYear - year) * 12 + (now.getUTCMonth() + 1 - month);
      if (monthsDiff > 6) {
        warnings.push(
          `availability.updated (${siteConfig.availability.updated}) is ${monthsDiff} months old (> 6 months)`,
        );
      }
    }
  }

  const projectsIndexPath = path.join(process.cwd(), 'src', 'content', 'projects', 'index.ts');
  if (fs.existsSync(projectsIndexPath)) {
    const mod = await import('../src/content/projects');
    const latestYear = mod.projects.reduce(
      (max: number, p: { year: number }) => Math.max(max, p.year),
      0,
    );
    if (latestYear > 0 && currentYear - latestYear > 1) {
      warnings.push(
        `newest project year (${latestYear}) is > 12 months behind current year (${currentYear})`,
      );
    }
  }

  if (warnings.length > 0) {
    console.warn('check:freshness WARNINGS:');
    for (const w of warnings) console.warn(`  - ${w}`);
  } else {
    console.log('check:freshness PASSED');
  }
}

main().catch((err) => {
  console.error('check:freshness errored:', err);
  process.exit(1);
});
