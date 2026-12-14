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
  server: {
    fs: { allow: [import.meta.dirname] },
    // PostHog's route, as vercel.json has it (analytics.js only sends from here with ?ph_test)
    proxy: {
      '/a7r/static': { target: 'https://eu-assets.i.posthog.com', changeOrigin: true, rewrite: p => p.replace(/^\/a7r/, '') },
      '/a7r/array': { target: 'https://eu-assets.i.posthog.com', changeOrigin: true, rewrite: p => p.replace(/^\/a7r/, '') },
      '/a7r': { target: 'https://eu.i.posthog.com', changeOrigin: true, rewrite: p => p.replace(/^\/a7r/, '') },
    },
  },
  // /api/region in development, from the same file Vercel runs. ?country=US stands in for the visitor's country
  // (analytics.js passes ?ck_country=US from the page); without it the country is unknown, so it asks first.
  plugins: [{
    name: 'api-region',
    configureServer(server) {
      server.middlewares.use('/api/region', async (req, res) => {
        const { GET } = await import('./api/region.js');
        const country = new URL(req.url, 'http://localhost').searchParams.get('country');
        const r = GET(new Request('http://localhost/api/region', { headers: country ? { 'x-vercel-ip-country': country } : {} }));
        res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
        res.end(await r.text());
      });
    },
  }],
  build: {
    outDir: join(import.meta.dirname, 'dist'),
    emptyOutDir: true,
    assetsDir: '_app',            // hashed modules; public/assets/ keeps the designs' own paths
    sourcemap: false,
    rollupOptions: { input: Object.fromEntries(pages(root).map(p => [relative(root, p).replace(/\.html$/, ''), p])) },
  },
});
