import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { defineConfig } from 'vite';

// Tie the offline shell to this exact build, including HTML-only changes.
const offline = {
  name: 'academic-os-offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const worker = readFileSync(new URL('./src/platform/offline-worker.js', import.meta.url), 'utf8');
    const icons = ['manifest.webmanifest', 'academic.svg', 'academic-192.png', 'academic-512.png'];
    const files = [...Object.keys(bundle), ...icons];
    const hash = createHash('sha256').update(worker).update(files.join('|')).update(bundle['index.html'].source);
    for (const path of icons) hash.update(readFileSync(new URL('./public/' + path, import.meta.url)));
    const variables = `const PREFIX = 'phdsim:' + self.registration.scope + ':';
const CACHE = PREFIX + '${hash.digest('hex').slice(0,16)}';
const FILES = ${JSON.stringify(files)};\n`;
    this.emitFile({ type:'asset', fileName:'offline.js', source:variables + worker });
  },
};

// Served from https://rexzchen.github.io/PhD-Simulator/ on Pages, and from / in dev.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/PhD-Simulator/' : '/',
  plugins: [offline],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/data/buddy-model.json')) return 'buddy-model';
          if (id.includes('/src/data/events/')) return 'scenes';
          if (id.endsWith('/src/i18n/zh/ui.js')) return 'zh-interface';
          if (id.includes('/src/i18n/zh/events')) return 'zh-scenes';
          if (id.includes('/src/i18n/zh/')) return 'zh';
        },
      },
    },
  },
}));
