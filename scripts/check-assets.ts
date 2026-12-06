import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const publicDir = path.join(rootDir, 'public');
const MAX_COVER_BYTES = 180 * 1024;
const MAX_VIDEO_BYTES = 1.5 * 1024 * 1024;

async function main() {
  const errors: string[] = [];
  const projectsIndexPath = path.join(rootDir, 'src', 'content', 'projects', 'index.ts');

  if (fs.existsSync(projectsIndexPath)) {
    const mod = await import('../src/content/projects');
    for (const project of mod.projects) {
      const mediaItems = [
        project.media.cover,
        ...(project.media.preview ? [project.media.preview] : []),
        ...(project.media.gallery ?? []),
      ];

      for (const item of mediaItems) {
        if (!item.alt || item.alt.trim().length === 0) {
          errors.push(`project(${project.slug}): empty alt for ${item.src}`);
        }
        const localPath = path.join(publicDir, item.src.replace(/^\/+/, ''));
        if (!fs.existsSync(localPath)) {
          errors.push(`project(${project.slug}): missing media file public/${item.src}`);
          continue;
        }
        const stat = fs.statSync(localPath);
        if (stat.size > MAX_COVER_BYTES) {
          errors.push(
            `project(${project.slug}): ${item.src} is ${(stat.size / 1024).toFixed(1)} KB (> 180 KB budget)`,
          );
        }
        if (/\.(webp|png|jpe?g|avif)$/i.test(localPath)) {
          const meta = await sharp(localPath).metadata();
          if (meta.width !== item.width || meta.height !== item.height) {
            errors.push(
              `project(${project.slug}): ${item.src} dimensions (${meta.width}x${meta.height}) do not match schema (${item.width}x${item.height})`,
            );
          }
        }
      }
    }
  }

  // Check any videos in public/media
  const mediaDir = path.join(publicDir, 'media');
  if (fs.existsSync(mediaDir)) {
    const checkVideos = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkVideos(full);
        } else if (/\.(mp4|webm)$/i.test(entry.name)) {
          const stat = fs.statSync(full);
          if (stat.size > MAX_VIDEO_BYTES) {
            errors.push(
              `${path.relative(rootDir, full)}: video exceeds 1.5 MB (${stat.size} bytes)`,
            );
          }
        }
      }
    };
    checkVideos(mediaDir);
  }

  if (errors.length > 0) {
    console.error(`check:assets FAILED (${errors.length} error(s)):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log('check:assets PASSED');
}

main().catch((err) => {
  console.error('check:assets errored:', err);
  process.exit(1);
});
