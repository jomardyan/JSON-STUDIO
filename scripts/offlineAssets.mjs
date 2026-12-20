import { hash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// The first page load finishes before the service worker takes control. Include
// the actual build outputs in its install step, including lazy worker chunks.
/** @returns {import('vite').Plugin} */
export function offlineAssets() {
  return {
    name: 'offline-assets',
    apply: 'build',
    async writeBundle({ dir }, bundle) {
      const assets = Object.keys(bundle).filter((file) => /\.(js|css)$/.test(file));
      const fonts = (await readdir(join(dir, 'lolisoft')))
        .filter((name) => name.endsWith('.woff2'))
        .map((name) => 'lolisoft/' + name);
      const files = [...assets, ...fonts].sort();
      const workerPath = join(dir, 'sw.js');
      const worker = await readFile(workerPath, 'utf8');
      if (!assets.length || !worker.includes('/* build assets */')) {
        throw new Error('Cannot generate offline asset list');
      }
      const theme = await readFile(join(dir, 'lolisoft', 'base.css'), 'utf8');
      const version = hash('sha256', JSON.stringify([files, theme, bundle['index.html']?.source])).slice(0, 12);
      await writeFile(
        workerPath,
        worker.replace('/* build assets */', JSON.stringify(files).slice(1, -1))
          .replace('__BUILD_ID__', version),
      );
    },
  };
}
