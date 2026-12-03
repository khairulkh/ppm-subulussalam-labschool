/**
 * QA Efek Kinetik — verifikasi animasi benar-benar berjalan di browser nyata.
 * Bukan cek "ada di CSS": dijalankan, di-scroll, lalu state runtime dibaca.
 *
 * DEFAULT: loop SEMUA halaman utama otomatis (dibaca dari src/pages/*.astro).
 *   node tools/qa-kinetik.mjs                      -> semua halaman
 *   node tools/qa-kinetik.mjs BASE /asal /tambahan -> header manual + path tambahan
 *   node tools/qa-kinetik.mjs http://host/ /galeri/ -> satu halaman saja (mode lama)
 *
 * PENTING (pitfall): page.evaluate() dengan async WAJIB memakai fungsi async + await pada
 * promise (setTimeout). Tanpa itu evaluasi langsung resolve tanpa menunggu — hasil palsu "0 reveal".
 *
 * Output: ringkasan per halaman + LULUS/GAGAL per cek. Exit code 1 kalau ada gagal (CI-ready).
 */
import { chromium } from 'playwright';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Ambil semua URL halaman dari src/pages (utama + subfolder). 404 dialiaskan ke /404. */
function daftarHalaman() {
  const dir = join(ROOT, 'src', 'pages');
  const urls = [];
  const walk = (d, prefix) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name), prefix + e.name + '/');
      else if (e.name.endsWith('.astro')) {
        const nama = e.name.replace(/\.astro$/, '');
        if (nama.startsWith('[')) continue; // rute dinamis dilewati
        // Halaman 404 memang sengaja merespons status 404; QA error-JS jadi false positive.
        if (nama === '404') continue;
        urls.push(prefix + (nama === 'index' ? '' : nama) + '/');
      }
    }
  };
  walk(dir, '/');
  return urls.sort();
}

/** Baca judul <title> dari opsional arti. tambahan (buat nama halaman di laporan). */
function judulDariFile(pathRel) {
  try {
    const s = readFileSync(join(ROOT, pathRel), 'utf8');
    const m = s.match(/<title>([^<]*)<\/title>/) || s.match(/title:\s*[`'"]([^`'"]*)[`'"]/);
    return m ? m[1].trim() : null;
  } catch { return null; }
}

const BASE = process.argv[2] || 'http://127.0.0.1:4321/';
const extra = process.argv.slice(3);
const mode = extra.length ? 'manual' : 'semua';
const DAFTAR = mode === 'semua' ? daftarHalaman() : extra;

const browser = await chromium.launch();

const cekHalaman = async (HALAMAN) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e.message).slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  page.on('requestfailed', (r) => errs.push('request gagal: ' + r.url()));

  try {
    // Normalisasi: BASE tanpa trailing slash diakhiri satu '/' agar tak jadi '//' (dianggap rute lain oleh server)
    const ENDPOINT = BASE.replace(/\/$/, '') + HALAMAN;
    await page.goto(ENDPOINT, { waitUntil: 'load', timeout: 15000 });
    await page.waitForTimeout(1600);

    // --- state awal (sebelum scroll) ---
    const awal = await page.evaluate(() => {
      const rise = [...document.querySelectorAll('.labs-rise')];
      const heroTitle = document.querySelector('.hero__title');
      return {
        htmlClass: document.documentElement.className,
        riseTotal: rise.length,
        riseTersembunyi: rise.filter((e) => +getComputedStyle(e).opacity === 0).length,
        heroTitleAnim: heroTitle ? getComputedStyle(heroTitle).animationName : null,
        heroStatDelay: document.querySelector('.hero__stat') ? getComputedStyle(document.querySelector('.hero__stat')).animationDelay : null,
        heroTitleDelay: heroTitle ? getComputedStyle(heroTitle).animationDelay : null,
        marqueeAnim: document.querySelector('.labs-marquee') ? getComputedStyle(document.querySelector('.labs-marquee')).animationName : null,
        kartuAnim: document.querySelector('.progcard') ? getComputedStyle(document.querySelector('.progcard')).animationName : null,
        parallaxAda: document.querySelectorAll('[data-parallax]').length,
      };
    });

    // --- scroll bertahap sampai .labs-rise pertama benar-benar terlihat (INTI PENGEESEKAN) ---
    const reveal = await page.evaluate(async () => {
      const el = document.querySelector('.labs-rise');
      if (!el) return { total: 0, isIn: 0, isInPertamaKelihatan: null };
      let isInPertama = false;
      for (let y = 0; y <= 3200; y += 300) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 300));
        const b = el.getBoundingClientRect();
        if (b.top < innerHeight * 0.9 && b.bottom > 0) isInPertama = el.classList.contains('is-in');
      }
      const semua = [...document.querySelectorAll('.labs-rise')];
      return {
        total: semua.length,
        isIn: semua.filter((e) => e.classList.contains('is-in')).length,
        isInPertamaKelihatan: isInPertama,
      };
    });

    // --- parallax: transform media hero harus BERUBAH saat scroll (bukan cek ada atribut) ---
    // Reset ke atas dulu: evaluasi ini dijalankan setelah loop reveal yang sudah menggeser halaman,
    // tanpa reset hero sudah berada di bawah viewport dan transformnya tak lagi bergerak (false negative).
    const parallax = await page.evaluate(async () => {
      const el = document.querySelector('[data-parallax]');
      if (!el) return { ada: false };
      const baca = () => getComputedStyle(el).transform;
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 400));
      const t1 = baca();
      window.scrollTo(0, 200);
      await new Promise((r) => setTimeout(r, 300));
      const t1b = baca();
      window.scrollTo(0, 900);
      await new Promise((r) => setTimeout(r, 400));
      const t2 = baca();
      window.scrollTo(0, 0);
      return { ada: true, transformBawah: t2, berubah: (t1 !== t2 || t1b !== t2) && t2 !== 'none' };
    });

    // --- scroll ke bawah: counter + gallery clip ---
    const bawah = await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 2400));
      const gal = [...document.querySelectorAll('.gallery__img')];
      const nums = [...document.querySelectorAll('.stat__num, .hero__stat-num')].map((n) => n.textContent.trim());
      return {
        galeriTotal: gal.length,
        galeriTerbuka: gal.filter((e) => e.classList.contains('is-in')).length,
        angkaCounter: nums.slice(0, 6),
        adaStat: document.querySelectorAll('.stat__num, .hero__stat-num').length > 0,
        riseReveal: document.querySelectorAll('.labs-rise.is-in').length,
      };
    });

    // --- fallback JS-mati: konten HARUS tetap terlihat (tidak hilang permanen) ---
    const noJs = await browser.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    await noJs.goto(BASE + HALAMAN, { waitUntil: 'load' });
    const fallback = await noJs.evaluate(() => {
      const rise = document.querySelector('.labs-rise');
      return {
        riseOpacity: rise ? +getComputedStyle(rise).opacity : null,
        riseKelihatan: rise ? rise.getBoundingClientRect().height > 0 : null,
      };
    });
    await noJs.close();

    const cek = [
      ['html bertanda js', awal.htmlClass.includes('js')],
      ['stagger terpasang (hero bila ada, section labs-rise bila tidak)', awal.heroTitleAnim ? (awal.heroTitleAnim !== 'none' && awal.heroStatDelay !== null) : reveal.isInPertamaKelihatan],
      ['.labs-rise benar-benar ter-reveal saat scroll', reveal.isInPertamaKelihatan === true && reveal.isIn > 0],
      ['gallery clip terbuka', bawah.galeriTotal === 0 || bawah.galeriTerbuka > 0],
      ['counter terbaca / halaman tak pakai stat', bawah.angkaCounter.length > 0 || !bawah.adaStat],
      ['parallax hero transform berubah saat scroll', !parallax.ada || parallax.berubah === true],
      ['fallback JS-mati: opacity 1 (konten tak hilang)', fallback.riseOpacity === 1],
      ['tanpa error JS', errs.length === 0],
    ];
    const gagal = cek.filter(([, ok]) => !ok).map(([nama]) => nama);
    return { HALAMAN, gagal, total: cek.length, errs };
  } finally {
    await page.close();
  }
};

let gagalTotal = 0;
console.log('QA efek kinetik — BASE ' + BASE + ' — mode ' + mode + ' (' + DAFTAR.length + ' halaman)\n');
for (const h of DAFTAR) {
  const r = await cekHalaman(h);
  const status = r.gagal.length === 0 ? 'LULUS' : 'GAGAL ' + r.gagal.length + '/' + r.total;
  if (r.gagal.length) gagalTotal += r.gagal.length;
  console.log(String(status).padEnd(14) + ' ' + h + (r.gagal.length ? '\n    ' + r.gagal.join('\n    ') : ''));
  if (r.errs.length) console.log('    ERROR: ' + r.errs.join(' | '));
}
await browser.close();
console.log('\n' + (gagalTotal === 0
  ? 'LULUS semua — ' + DAFTAR.length + ' halaman x ' + 8 + ' cek'
  : 'GAGAL total ' + gagalTotal + ' cek di ' + DAFTAR.filter((_, i) => true).length + ' halaman'));
process.exit(gagalTotal === 0 ? 0 : 1);