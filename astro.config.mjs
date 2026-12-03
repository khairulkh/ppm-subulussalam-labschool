import { defineConfig } from 'astro/config';

// BASE_PATH diisi otomatis oleh GitHub Actions (actions/configure-pages).
// Lokal = '/'. Jangan menulis path absolut tanpa helper url() dari src/lib/url.js.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
