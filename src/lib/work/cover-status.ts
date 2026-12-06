import fs from 'node:fs';
import path from 'node:path';
import type { Project } from '@/content/schemas';

/**
 * Server-only helper checking which generated project cover assets already exist in public/.
 */
export function getCoverAvailability(items: readonly Project[]): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const item of items) {
    const diskPath = path.join(process.cwd(), 'public', item.media.cover.src.replace(/^\/+/, ''));
    result[item.slug] = fs.existsSync(diskPath);
  }
  return result;
}
