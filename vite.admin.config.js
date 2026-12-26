// Keep Admin dependencies and output separate so the personal site's chunks stay identical.
import { defineConfig } from 'vite';
import { join } from 'node:path';
const root = join(import.meta.dirname, 'admin-consent');
export default defineConfig({
  root, envDir: join(import.meta.dirname,'site'), publicDir: false,
  build: {
    outDir: join(import.meta.dirname, 'dist'), emptyOutDir: false,
    assetsDir: '_admin', sourcemap: false,
    rollupOptions: { input: join(root, 'sign-in-admin.html') }
  }
});
