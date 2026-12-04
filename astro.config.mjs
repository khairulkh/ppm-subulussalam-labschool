import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// BASE_PATH diisi otomatis oleh GitHub Actions (actions/configure-pages).
// Lokal = '/'. Jangan menulis path absolut tanpa helper url() dari src/lib/url.js.
// site: wajib diisi agar canonical/og:image/sitemap memakai domain produksi, bukan localhost.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  site: 'https://khairulkh.github.io/ppm-subulussalam-labschool',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [sitemap()],
});
