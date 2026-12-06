// The site is the approved designs (designs/website), turned into pages by scripts/port-designs.py:
// site/*.html are the pages, public/assets/ their styles, scripts and pictures (served as they are),
// and site/js/ the modules that do the real work (sign-in, payment, docs, search, downloads).
import { defineConfig } from 'vite';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, 'site');
const pages = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? (f === 'js' ? [] : pages(p)) : f.endsWith('.html') ? [p] : [];
});

export default defineConfig({
  root,
  publicDir: join(import.meta.dirname, 'public'),
  server: { fs: { allow: [import.meta.dirname] } },
  build: {
    outDir: join(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    assetsDir: '_app',            // hashed modules; public/assets/ keeps the designs' own paths
    sourcemap: false,
    rollupOptions: { input: Object.fromEntries(pages(root).map(p => [relative(root, p).replace(/\.html$/, ''), p])) },
  },
});
