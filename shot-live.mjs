// Screenshot halaman live: viewport 1440 & 390, TUNGGU lazy-load benar-benar selesai.
// Beda dari cek-selesai.mjs: scroll bertahap + await gambar complete, supaya gambar
// di bawah fold tidak tertangkap sebagai placeholder kosong.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const BASE = 'https://khairulkh.github.io/ppm-subulussalam-labschool';
const OUT = path.resolve(import.meta.dirname, 'shot-live');
mkdirSync(OUT, { recursive: true });

// Halaman utama untuk QA visual portofolio
const HALAMAN = [
  { nama: 'beranda', url: '/' },
  { nama: 'tentang-kami', url: '/tentang-kami/' },
  { nama: 'galeri', url: '/galeri/' },
  { nama: 'penerimaan-santri-baru', url: '/penerimaan-santri-baru/' },
];

const VIEWPORT = [
  { w: 1440, h: 900, sufiks: '-desktop.png' },
  { w: 390, h: 844, sufiks: '-mobile.png' },
];

async function muatSemuaGambar(page) {
  await page.evaluate(async () => {
    const semua = Array.from(document.images);
    await Promise.all(semua.map((img) => (img.complete
      ? Promise.resolve()
      : new Promise((res) => {
        img.onload = res;
        img.onerror = res;
      }))));
  });
}

const browser = await chromium.launch();
const stats = [];

for (const h of HALAMAN) {
  for (const vp of VIEWPORT) {
    const ctx = await browser.newContext({
      viewport: { width: vp.w, height: vp.h },
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(120000);
    const target = BASE + h.url;
    await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 60000 });

    // scroll bertahap sampai dasar halaman agar lazy-load terpicu
    const tinggi = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < tinggi; y += Math.floor(vp.h * 0.8)) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(200);
    }
    await muatSemuaGambar(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    const berkas = path.join(OUT, h.nama + vp.sufiks);
    await page.screenshot({ path: berkas, fullPage: true, timeout: 120000 });
    stats.push(`${h.nama}${vp.sufiks}`);
    await ctx.close();
  }
}

await browser.close();
console.log(stats.join('\n'));